// Kitty's Bakery (story links: Lulu's Magical Bakery, Bunny's Birthday Party).
// Four activities chosen from a picture menu:
//   Mix & bake     follow a picture recipe in order, count eggs, stir (circles or taps), fill tins, bake.
//   Decorate       free creative cupcakes and birthday cakes (frosting, sprinkles, toppers, candles).
//   Serve orders   friends order with picture bubbles; load the plate and hand it over (counting,
//                  adding two groups, taking away). These moments record learning observations.
//   Cookie shapes  press the cutter that matches the shape a friend wants (2-D shapes, recorded).
// The place itself is free play: no timers, no scores, and a natural stopping point after each activity.
import { INK, star } from '../../art/characters.js';
import { COLORS } from '../../art/props.js';
import { food } from '../art/food.js';
import { NUMBER_WORDS, css, shuffle } from '../kit.js';
import { progress } from '../../progress.js';
import { svgNS } from '../../util.js';

const W = (n) => NUMBER_WORDS[n] || String(n);
const HIT = (r = 62) => `<circle r="${r}" fill="transparent" stroke="none"/>`;
// The kit records observations only for 'guided' games; the bakery is free play, so its guided
// steps (serving and cookie shapes) record here, and decorating records nothing.
function track(g, skill) {
  const tr = g.attempt(skill);
  return Object.assign(tr, { finish(detail) { const r = tr.done(detail); progress.addObs({ skill, result: r, game: 'bakery', detail: String(detail).slice(0, 80), level: 'K', source: 'game' }); return r; } });
}
const PASTRY = {
  pink: { art: () => food('cupcake', { color: '#ff9fc4' }), one: 'strawberry cupcake', many: 'strawberry cupcakes' },
  choc: { art: () => food('cupcake', { color: '#8a5a3b' }), one: 'chocolate cupcake', many: 'chocolate cupcakes' },
  cookie: { art: () => food('cookie'), one: 'cookie', many: 'cookies' },
  donut: { art: () => food('donut'), one: 'donut', many: 'donuts' },
};
const nameOf = (k, n) => (n === 1 ? PASTRY[k].one : PASTRY[k].many);
const CUSTOMERS = ['bella', 'bunny', 'ollie', 'twinkle', 'sparky', 'rainbow'];

export default {
  levels: [{ name: "Kitty's Bakery" }],
  async play(g) {
    css('bakery', `.game[data-game="bakery"] .stir-spoon{transition:none}.batter-spin{transform-box:fill-box;transform-origin:center}.game[data-game="bakery"] .g-tray{gap:6px}.game[data-game="bakery"] .g-tray button{width:52px;height:52px;border-radius:16px}.game[data-game="bakery"] .g-tray .sep{display:none}`);
    const lulu = g.addActor('lulu', { x: 340, y: 880, s: 0.45 });
    await g.instruct('lulu', "Welcome to my bakery, {name}! Let us bake something yummy together.", { ar: 'أهلًا بك في مخبزي! هيا نخبز معًا.' });
    const menuArt = {
      mix: `<g transform="translate(0 10) scale(1.1)">${food('bowl', { color: '#ff9fc4', fill: '#fff3c4' })}</g><g transform="translate(26 -30) scale(.7)">${food('whisk')}</g>`,
      decorate: `<g transform="scale(1.5)">${food('cupcake', { color: '#c9a7f5' })}</g><g transform="translate(0 -46) scale(.6)">${food('cherry')}</g>`,
      serve: `<g transform="translate(0 30) scale(.8)">${food('plate')}</g><g transform="translate(-24 4) scale(.8)">${food('cookie')}</g><g transform="translate(26 -4) scale(.9)">${food('cupcake', { color: '#ff9fc4' })}</g>`,
      cookies: `<g transform="translate(-24 -10) scale(.8)">${food('shapecookie', { kind: 'star' })}</g><g transform="translate(28 22) scale(.6)">${food('shapecookie', { kind: 'heart' })}</g>`,
    };
    for (;;) {
      g.clearTray();
      const pick = await g.menu([
        { id: 'mix', label: 'Mix and bake', art: menuArt.mix },
        { id: 'decorate', label: 'Decorate', art: menuArt.decorate },
        { id: 'serve', label: 'Serve friends', art: menuArt.serve },
        { id: 'cookies', label: 'Cookie shapes', art: menuArt.cookies },
      ], 'What shall we do in the bakery?', 'lulu');
      if (pick === 'mix') await mixAndBake(g, lulu);
      if (pick === 'decorate') await decorate(g, lulu);
      if (pick === 'serve') await serveOrders(g, lulu);
      if (pick === 'cookies') await cookieShapes(g, lulu);
      g.clearLayer('back', 'mid', 'front', 'ui');
      g.clearTray();
      lulu.pose('idle'); lulu.x = 340; lulu.y = 880; lulu.place();
      await g.offerBreak('lulu', 'That was fun! Do you want to keep baking, or are you all done?');
    }
  },
};

// ---------------- Mix & bake ----------------
async function mixAndBake(g, lulu) {
  const eggsN = 2 + Math.floor(Math.random() * 2);
  const steps = [{ k: 'egg', n: eggsN, say: `${W(eggsN)} eggs` }, { k: 'flour', say: 'flour' }, { k: 'sugar', say: 'sugar' }, { k: 'milk', say: 'milk' }];
  // recipe card with pictures and numbers
  const card = g.sprite('', { x: 600, y: 150, layer: 'back' });
  const drawCard = (cur) => card.draw(`<rect x="-300" y="-72" width="600" height="144" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/>
    ${steps.map((s, i) => `<g transform="translate(${-225 + i * 150} 0)">${i === cur ? `<circle r="64" fill="#fff6c2" stroke="#ffd65a" stroke-width="6"/>` : ''}<g transform="scale(${s.k === 'egg' ? 0.8 : 0.7})" opacity="${i < cur ? 0.35 : 1}">${food(s.k)}</g>
      ${s.n ? `<g transform="translate(36 40)"><circle r="20" fill="#ff9fc4" stroke="${INK}" stroke-width="4"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="${INK}" font-family="Baloo 2">${s.n}</text></g>` : ''}
      ${i < cur ? `<path d="M-20 0 L-4 16 L24 -18" fill="none" stroke="#3fbf7f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`).join('')}`);
  drawCard(0);
  const bowl = g.sprite(food('bowl', { color: '#ff9fc4', fill: '#fff3c4' }) + HIT(90), { x: 600, y: 690, s: 1.7, layer: 'back', r: 170 });
  const batter = g.sprite('', { x: 600, y: 680, s: 1.7, layer: 'mid' });
  const inBowl = [];
  const drawBatter = (mixed) => batter.draw(mixed ? `<ellipse class="batter-spin" cy="0" rx="54" ry="12" fill="#f6d9a0"/><path d="M-30 0 Q0 -8 30 0" stroke="#e8c47c" stroke-width="3" fill="none"/>`
    : inBowl.map((k, i) => ({ egg: `<ellipse cx="${-26 + i * 14}" cy="-2" rx="9" ry="6" fill="#ffd65a" stroke="${INK}" stroke-width="2"/>`, flour: '<ellipse cx="-10" cy="-4" rx="24" ry="7" fill="#fff" stroke="none"/>', sugar: '<ellipse cx="18" cy="-4" rx="18" ry="6" fill="#f4f4ff" stroke="none"/>', milk: '<ellipse cy="0" rx="46" ry="9" fill="#fffaf0" opacity=".85" stroke="none"/>' }[k] || '')).join(''));
  await g.instruct('lulu', "Here is our recipe! Let us follow it, one step at a time.", { ar: 'هذه وصفتنا! لنتبعها خطوة بخطوة.' });
  // step 1: count the eggs
  await g.instruct('lulu', `First, put ${W(eggsN)} eggs in the bowl. Drag them, or tap an egg and then the bowl.`, { ar: `أولًا، ضعي ${eggsN} بيضات في الوعاء` });
  let eggs = [0, 1, 2, 3, 4].map((i) => g.sprite(food('egg') + HIT(50), { x: 340 + i * 130, y: 470, s: 1.1, r: 60 }));
  for (let n = 1; n <= eggsN; n++) {
    const { item } = await g.dragTo(eggs, [bowl]);
    eggs = eggs.filter((e) => e !== item); item.locked = true;
    await item.to({ x: 600, y: 600, s: 0.8 }, 0.25); g.sfx('pop'); item.remove('none');
    inBowl.push('egg'); drawBatter(false); g.fx('sparkle', 600, 640, 6);
    await g.word(W(n), 'lulu');
  }
  eggs.forEach((e) => e.remove());
  await g.say('lulu', `${W(eggsN)} eggs, just like the recipe!`, { expr: 'excited' });
  // steps 2-4: ingredients in order
  const shelf = ['flour', 'sugar', 'milk', 'butter'];
  const pos = { flour: 340, sugar: 470, milk: 730, butter: 860 };
  const allIngs = shelf.map((k) => { const s = g.sprite(food(k) + HIT(60), { x: pos[k], y: 470, s: 1.05, r: 70 }); s.k = k; return s; });
  let ings = allIngs.slice();
  for (let si = 1; si < steps.length; si++) {
    drawCard(si);
    const want = steps[si].k;
    let wrong = 0;
    await g.instruct('lulu', si === 1 ? 'Next, the flour!' : si === 2 ? 'Now add the sugar.' : 'Last, pour in the milk.', { ar: 'المكوّن التالي' });
    for (;;) {
      const { item } = await g.dragTo(ings, [bowl]);
      if (item.k === want) {
        item.locked = true; item.glow(false);
        await item.to({ x: 640, y: 560, rot: -60 }, 0.35); g.sfx(want === 'milk' ? 'splash' : 'mix'); g.fx('sparkle', 600, 640, 8);
        inBowl.push(want); drawBatter(false);
        await item.to({ x: pos[want], y: 470, rot: 0 }, 0.35); item.g.classList.add('dim');
        ings = ings.filter((x) => x !== item);
        await g.say('lulu', g.pick(['In it goes!', 'Yes!', 'Perfect!']) + ` ${want}.`);
        break;
      }
      g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.35).catch(() => {});
      await g.say('lulu', `That is ${item.k}. Look at the recipe: we need ${want} now!`, { expr: 'thinking' });
      if (++wrong >= 2) ings.forEach((x) => x.glow(x.k === want));
    }
  }
  drawCard(4);
  allIngs.forEach((s) => s.remove());
  // stir: circles OR taps
  const spoon = g.sprite(food('spoon'), { x: 600, y: 600, s: 1.3, layer: 'front', cls: 'stir-spoon' });
  await g.instruct('lulu', 'Stir it round and round! Move your finger in circles, or tap the bowl many times.', { ar: 'حرّكي الخليط بشكل دائري أو انقري على الوعاء' });
  let prog = 0, lastA = null, nextSfx = 0.15;
  await g.hold((resolve) => {
    const cx = 600, cy = 680;
    const bump = (d) => {
      prog = Math.min(1, prog + d);
      const a = prog * Math.PI * 8;
      spoon.set({ x: cx + Math.cos(a) * 80, y: cy - 70 + Math.sin(a) * 20, rot: Math.cos(a) * 20 });
      if (prog >= nextSfx) { g.sfx('mix'); nextSfx += 0.18; }
      if (prog > 0.5) drawBatter(true);
      if (prog >= 1) { off(); resolve(); }
    };
    const down = (e) => { const p = g.toSvg(e); if (Math.hypot(p.x - cx, p.y - cy) < 230) { bump(0.12); lastA = Math.atan2(p.y - cy, p.x - cx); } };
    const move = (e) => { if (lastA == null) return; const p = g.toSvg(e); const a = Math.atan2(p.y - cy, p.x - cx); let d = a - lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; lastA = a; if (Math.hypot(p.x - cx, p.y - cy) < 320) bump(Math.abs(d) / (Math.PI * 6)); };
    const up = () => { lastA = null; };
    const off = () => { g.svg.removeEventListener('pointerdown', down); g.svg.removeEventListener('pointermove', move); g.svg.removeEventListener('pointerup', up); };
    g.svg.addEventListener('pointerdown', down); g.svg.addEventListener('pointermove', move); g.svg.addEventListener('pointerup', up);
    g.cleanups.push(off);
  });
  spoon.remove(); g.sfx('sparkle'); drawBatter(true);
  await g.say('lulu', 'Smooth and creamy! Great stirring.', { expr: 'excited' });
  // fill the tins
  card.remove('none');
  const tray = g.sprite(`<rect x="-280" y="-20" width="560" height="60" rx="18" fill="#b9c3d4" stroke="${INK}" stroke-width="5"/>`, { x: 600, y: 410, layer: 'back' });
  const tins = [0, 1, 2, 3, 4, 5].map((i) => g.sprite(food('tin', { color: ['#8cc8ff', '#ff9fc4', '#ffd65a'][i % 3] }) + HIT(55), { x: 365 + i * 94, y: 400, s: 1.05, r: 60 }));
  await g.instruct('lulu', 'Now fill the cupcake tins. Tap each tin!', { ar: 'انقري على كل قالب لملئه' });
  let filled = 0, left = tins.slice();
  while (left.length) {
    const t = await g.tap(left); left = left.filter((x) => x !== t);
    t.draw(food('tin', { color: ['#8cc8ff', '#ff9fc4', '#ffd65a'][tins.indexOf(t) % 3], full: true })); g.sfx('pop'); g.fx('sparkle', t.x, t.y - 20, 5);
    await g.word(W(++filled), 'lulu');
  }
  bowl.remove(); batter.remove();
  // bake: drag the tray into the oven (or tap tray then oven)
  const oven = g.sprite(food('oven', { on: false }) + HIT(110), { x: 640, y: 690, s: 0.95, layer: 'back', r: 170 });
  const trayGroup = g.sprite(`<rect x="-280" y="-20" width="560" height="60" rx="18" fill="#b9c3d4" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${-235 + i * 94} -10)">${food('tin', { color: ['#8cc8ff', '#ff9fc4', '#ffd65a'][i % 3], full: true })}</g>`).join('')}<rect x="-280" y="-80" width="560" height="140" fill="transparent" stroke="none"/>`, { x: 600, y: 410, r: 150 });
  tray.remove('none'); tins.forEach((t) => t.remove('none'));
  await g.instruct('lulu', 'Into the warm oven! Move the tray to the oven.', { ar: 'ضعي الصينية في الفرن' });
  await g.dragTo([trayGroup], [oven]);
  await trayGroup.to({ x: 640, y: 700, s: 0.28 }, 0.4); trayGroup.remove('none');
  oven.draw(food('oven', { on: true })); g.sfx('oven');
  lulu.pose('dance');
  await g.say('lulu', 'The oven is warm. Watch the cupcakes rise! Let us wiggle while they bake.');
  g.sfx('sizzle'); await g.wait(1.6);
  g.sfx('ding'); lulu.pose('idle');
  oven.draw(food('oven', { on: false }));
  const cols = ['#ff9fc4', '#c9a7f5', '#ffd65a', '#8fe3b0', '#8cc8ff', '#ffb27a'];
  const cakes = [];
  for (let i = 0; i < 6; i++) {
    const c = g.sprite(food('cupcake', { color: cols[i] }), { x: 640, y: 700, s: 0.3, layer: 'front' });
    cakes.push(c); g.sfx('pop');
    await c.to({ x: 370 + (i % 3) * 230 - (i > 2 ? 0 : 0), y: i < 3 ? 300 : 460, s: 1.4 }, 0.35, (t) => 1 - Math.pow(1 - t, 3));
  }
  g.fx('confetti', 600, 300); g.sfx('tada'); lulu.pose('cheer');
  await g.say('lulu', 'We baked six cupcakes! You are a wonderful baker, {name}!', { expr: 'excited' });
  lulu.pose('idle');
  cakes.forEach((c) => c.remove()); oven.remove();
}

// ---------------- Decorate (free creative) ----------------
async function decorate(g, lulu) {
  const kind = await g.menu([
    { id: 'cupcake', label: 'Cupcake', art: `<g transform="scale(1.6)">${food('cupcake', { color: '#ff9fc4' })}</g>` },
    { id: 'cake', label: 'Birthday cake', art: `<g transform="translate(0 14) scale(.9)">${food('cake', { color: '#c9a7f5' })}</g><g transform="translate(0 -34) scale(.7)">${food('candle')}</g>` },
  ], 'Do you want to decorate a cupcake or a birthday cake?', 'lulu');
  const st = { frost: '#ff9fc4', sprinkles: [], toppers: [], candles: 0, lit: true };
  const FROST = [['pink', '#ff9fc4'], ['purple', '#c9a7f5'], ['blue', '#8cc8ff'], ['yellow', '#ffe680'], ['chocolate', '#8a5a3b']];
  const stand = g.sprite(food('cakestand'), { x: 600, y: 790, s: 1.8, layer: 'back' });
  const treat = g.sprite('', { x: 600, y: kind === 'cake' ? 720 : 640, s: 1, r: 220 });
  const TOP = kind === 'cake' ? -150 : -170;
  const draw = () => {
    const base = kind === 'cake'
      ? `<rect x="-200" y="-120" width="400" height="190" rx="26" fill="#fff0d0" stroke="${INK}" stroke-width="6"/><path d="M-200 -110 ${Array.from({ length: 8 }, () => 'q25 40 50 0').join(' ')} V-120 H-200Z" fill="${st.frost}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-206" y="-150" width="412" height="44" rx="22" fill="${st.frost}" stroke="${INK}" stroke-width="6"/>`
      : `<path d="M-130 -20 L-100 150 H100 L130 -20Z" fill="#ffd9a8" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-70 -14 L-58 146 M0 -14 V146 M70 -14 L58 146" stroke="${INK}" stroke-width="4"/>
         <path d="M-150 -10 Q-170 -70 -110 -90 Q-110 -150 -40 -150 Q-10 -200 40 -160 Q110 -160 110 -96 Q170 -70 150 -10Z" fill="${st.frost}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
         <path d="M-110 -60 Q0 -30 110 -60 M-60 -110 Q0 -90 60 -110" fill="none" stroke="#fff" stroke-width="7" opacity=".55" stroke-linecap="round"/>`;
    const spr = st.sprinkles.map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="16" height="6" rx="3" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
    const tops = st.toppers.map((k, i) => `<g transform="translate(${(i - (st.toppers.length - 1) / 2) * 110} ${kind === 'cake' ? -30 : TOP - 10}) scale(${kind === 'cake' ? 1.5 : 1.2})">${topperArt(k)}</g>`).join('');
    const cnd = Array.from({ length: st.candles }, (_, i) => `<g transform="translate(${(i - (st.candles - 1) / 2) * 60} ${TOP - 4}) scale(1.4)">${food('candle', { color: ['#8cc8ff', '#ff9fc4', '#ffd65a', '#8fe3b0', '#c9a7f5'][i % 5], lit: st.lit })}</g>`).join('');
    treat.draw(base + spr + tops + cnd + `<rect x="-230" y="-260" width="460" height="420" fill="transparent" stroke="none"/>`);
  };
  draw();
  const bounce = () => treat.to({ s: 1.06 }, 0.12).then(() => treat.to({ s: 1 }, 0.15)).catch(() => {});
  const swatch = (c) => `<svg viewBox="-50 -50 100 100"><circle r="40" fill="${c}" stroke="${INK}" stroke-width="6"/></svg>`;
  const icon = (m, vb = '-60 -60 120 120') => `<svg viewBox="${vb}">${m}</svg>`;
  g.tray(`${FROST.map(([n, c]) => `<button class="sw" data-f="${c}" data-n="${n}" aria-label="${n} frosting">${swatch(c)}</button>`).join('')}<span class="sep"></span>
    <button data-a="sprinkles" aria-label="sprinkles">${icon(food('sprinkles'))}</button>
    ${['strawberry', 'star', 'heart'].map((k) => `<button data-t="${k}" aria-label="${k}">${icon(topperArt(k), '-40 -40 80 80')}</button>`).join('')}
    ${kind === 'cake' ? `<button data-a="candle" aria-label="candle">${icon(food('candle'), '-40 -70 80 90')}</button>` : ''}
    <button data-a="clear" aria-label="start again">${icon(`<path d="M-30 -10 A32 32 0 1 1 -20 26" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-46 -24 L-30 -10 L-14 -26" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`)}</button>
    <button class="go" data-a="done" aria-label="finished">${icon(`<path d="M-30 0 L-8 22 L32 -24" fill="none" stroke="#3fbf7f" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`)}</button>`, (b) => trayHit && trayHit(b));
  let trayHit = null;
  const nextTray = () => g.hold((res) => { trayHit = (b) => { trayHit = null; res(b); }; });
  const bunny = kind === 'cake' ? g.addActor('bunny', { x: 880, y: 880, s: 0.38, dir: 'left' }) : null;
  await g.instruct('lulu', kind === 'cake' ? "It is Bunny's birthday! Decorate the cake any way you like. Bunny is five, so you could add candles too." : 'Make your cupcake beautiful! Choose a frosting color, sprinkles and toppings.', { ar: 'زيّني كما تحبين!' });
  const used = new Set();
  for (;;) {
    const b = await nextTray();
    g.trayEl.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    if (b.dataset.f) { st.frost = b.dataset.f; used.add(b.dataset.n); g.sfx('mix'); bounce(); draw(); g.word(`${b.dataset.n} frosting`).catch(() => {}); continue; }
    if (b.dataset.t) { if (st.toppers.length >= 3) st.toppers.shift(); st.toppers.push(b.dataset.t); g.sfx('pop'); g.fx('sparkle', 600, treat.y + TOP, 6); bounce(); draw(); g.word(b.dataset.t).catch(() => {}); continue; }
    const a = b.dataset.a;
    if (a === 'sprinkles') {
      for (let i = 0; i < 14; i++) st.sprinkles.push([g.rand(-120, 110), kind === 'cake' ? g.rand(-150, -110) : g.rand(-140, -30), g.pick(['#5ab0ff', '#ffd65a', '#6fd38a', '#ff5a6e', '#fff', '#c9a7f5']), g.rand(0, 180)]);
      if (st.sprinkles.length > 70) st.sprinkles.splice(0, 14);
      g.sfx('shaker'); draw(); g.word('sprinkles!').catch(() => {}); continue;
    }
    if (a === 'candle') {
      if (st.candles >= 9) { await g.say('lulu', 'That is a lot of candles! The cake is full.'); continue; }
      st.candles++; st.lit = true; g.sfx('ding'); draw();
      await g.word(W(st.candles), 'bunny');
      if (st.candles === 5 && bunny) { bunny.pose('jump'); await g.say('bunny', 'Five candles! I am five today! Thank you!', { expr: 'excited' }); bunny.pose('idle'); }
      continue;
    }
    if (a === 'clear') { Object.assign(st, { sprinkles: [], toppers: [], candles: 0 }); g.sfx('whoosh'); draw(); continue; }
    if (a === 'done') break;
  }
  g.clearTray();
  if (kind === 'cake' && st.candles > 0) {
    await g.instruct('bunny', 'Make a wish! Now blow out the candles. Blow, or tap the cake!', { ar: 'تمنّي أمنية ثم أطفئي الشموع' });
    await g.tap([treat]); st.lit = false; draw(); g.sfx('whoosh'); g.fx('stars', 600, treat.y + TOP - 40, 14);
    bunny.pose('cheer'); await g.say('bunny', 'Hooray! Happy birthday to me!', { expr: 'excited' }); bunny.pose('idle');
  }
  lulu.pose('cheer'); g.sfx('tada'); g.fx('confetti', 600, 300);
  await g.say('lulu', `What a beautiful ${kind === 'cake' ? 'cake' : 'cupcake'}! ${used.size ? `I love the ${[...used].pop()} frosting.` : ''} You are so creative, {name}!`, { expr: 'excited' });
  lulu.pose('idle'); bunny && bunny.remove(); stand.remove('none'); treat.remove('none');
}
function topperArt(k) {
  if (k === 'star') return star(0, 0, 26, '#ffd65a', `stroke="${INK}" stroke-width="4"`);
  if (k === 'heart') return `<path d="M0 22 C-38 -4 -16 -34 0 -14 C16 -34 38 -4 0 22Z" fill="#ff6fa5" stroke="${INK}" stroke-width="4"/>`;
  return `<g transform="scale(.7)">${food(k)}</g>`;
}

// ---------------- Serve orders (records counting / adding / taking away) ----------------
async function serveOrders(g, lulu) {
  const kinds = ['pink', 'choc', 'cookie', 'donut'];
  const xs = [360, 520, 680, 840];
  const caseBg = g.sprite(`<rect x="-330" y="-90" width="660" height="180" rx="26" fill="#e8f4ff" fill-opacity=".85" stroke="${INK}" stroke-width="5"/><path d="M-330 60 H330" stroke="${INK}" stroke-width="4"/>`, { x: 600, y: 330, layer: 'back' });
  const plate = g.sprite(food('plate') + `<ellipse rx="140" ry="60" fill="transparent" stroke="none"/>`, { x: 520, y: 650, s: 1.2, layer: 'back', r: 170 });
  const order = ['count', 'add', 'sub'];
  const who = shuffle(CUSTOMERS).slice(0, 3);
  for (let oi = 0; oi < 3; oi++) {
    const type = order[oi];
    const c = who[oi];
    const cust = g.addActor(c, { x: 1150, y: 880, s: 0.42, dir: 'left' });
    g.sfx('bell');
    await cust.to(850, 880, 1.2); cust.face('left');
    // the order
    let want = {}, skill = 'math.cc.count-10', line = '', own = null;
    if (type === 'count') { const k = g.pick(kinds), n = 2 + Math.floor(Math.random() * 4); want = { [k]: n }; line = `May I have ${W(n)} ${nameOf(k, n)}, please?`; }
    else if (type === 'add') { const [a, b] = shuffle(kinds); const na = 1 + Math.floor(Math.random() * 3), nb = 1 + Math.floor(Math.random() * 2); want = { [a]: na, [b]: nb }; skill = 'math.oa.add-5'; line = `I would like ${W(na)} ${nameOf(a, na)} and ${W(nb)} ${nameOf(b, nb)}, please!`; }
    else {
      skill = 'math.oa.sub-5';
      own = [0, 1, 2, 3, 4].map((i) => g.sprite(PASTRY.pink.art(), { x: 640 + (i % 3) * 70, y: i < 3 ? 520 : 470, s: 0.75, layer: 'front' }));
      await g.say(c, 'Look, I have five cupcakes!', { expr: 'excited' });
      for (let i = 0; i < 5; i++) { own[i].set({ s: 0.85 }); await g.word(W(i + 1), c); own[i].set({ s: 0.75 }); }
      await g.say(c, 'Yum! I will eat two of them.');
      for (let i = 4; i > 2; i--) { g.sfx('chomp'); await own[i].to({ x: cust.x, y: 760, s: 0.2 }, 0.45); own[i].remove('none'); }
      own = own.slice(0, 3);
      const left = 3;
      want = { cookie: left };
      line = 'I had five, and I ate two. Please give me one cookie for each cupcake I have left!';
    }
    const bubble = g.sprite(orderBubble(type === 'sub' ? null : want), { x: 820, y: type === 'sub' ? 190 : 520, s: 1.1, layer: 'front' });
    await g.instruct(c, line, { ar: 'هل يمكنك تحضير طلبي؟' });
    if (oi === 0) await g.say('lulu', 'Put the treats on the plate. When the plate is ready, ring the bell to give it to our friend!');
    // load the plate (drag a treat, or tap it then tap the plate), then ring the bell to hand it over
    const tr = track(g, skill);
    const onPlate = [];
    const mkSources = () => kinds.map((k, i) => { const s = g.sprite(PASTRY[k].art() + HIT(55), { x: xs[i], y: 320, s: 1.05, r: 70 }); s.k = k; return s; });
    let sources = mkSources();
    let bell = null;
    const mkBell = () => { bell && bell.remove('none'); bell = g.sprite(SERVICE_BELL + HIT(70), { x: 660, y: 810, s: 1, r: 80 }); bell.g.classList.toggle('dim', !onPlate.length); return bell; };
    mkBell();
    const guide = () => {
      if (tr.misses < 2) return;
      const have = {}; onPlate.forEach((k) => (have[k] = (have[k] || 0) + 1));
      const need = Object.keys(want).find((k) => (have[k] || 0) < want[k]);
      sources.forEach((s) => s.glow(s.k === need)); plate.glow(!!need); bell.glow(!need);
    };
    const drawPlate = () => plate.draw(food('plate') + `<ellipse rx="140" ry="60" fill="transparent" stroke="none"/>` + onPlate.map((k, i) => `<g transform="translate(${-80 + (i % 5) * 40} ${-14 - Math.floor(i / 5) * 30}) scale(.5)">${PASTRY[k].art()}</g>`).join(''));
    for (;;) {
      const dragP = g.dragTo(sources, [plate]);
      const bellP = onPlate.length ? g.tap([bell]).then(() => 'bell') : new Promise(() => {});
      dragP.catch(() => {}); bellP.catch(() => {});
      const res = await Promise.race([dragP, bellP]);
      if (res === 'bell') {
        // retire the unfinished drag listeners by rebuilding the treats
        sources.forEach((x) => x.remove('none')); sources = mkSources(); plate.g.classList.remove('droppable', 'hover');
        g.sfx('ding'); mkBell();
        const have = {}; onPlate.forEach((k) => (have[k] = (have[k] || 0) + 1));
        const ok = Object.keys({ ...want, ...have }).every((k) => (want[k] || 0) === (have[k] || 0));
        await plate.to({ x: 700, y: 720, s: 1 }, 0.4);
        if (ok) {
          tr.finish(line);
          g.sfx('chomp'); cust.pose('cheer'); g.fx('hearts', 850, 650);
          const total = onPlate.length;
          await g.say(c, type === 'add' ? `${Object.values(want)[0]} and ${Object.values(want)[1]} make ${W(total)} treats! Thank you!` : type === 'sub' ? 'Three left, and three cookies! Just right. Thank you!' : 'That is just right! Thank you so much!', { expr: 'excited' });
          onPlate.length = 0; drawPlate(); plate.set({ x: 520, y: 650, s: 1.2 });
          break;
        }
        tr.miss();
        // count together, then fix gently
        cust.pose('think');
        await g.say('lulu', 'Let us count what is on the plate.');
        for (const k of Object.keys(have)) await g.say('lulu', `${W(have[k])} ${nameOf(k, have[k])}.`);
        const extra = Object.keys(have).filter((k) => have[k] > (want[k] || 0));
        if (extra.length) {
          await g.say(c, `Oh! That is a little too many. ${type === 'sub' ? 'I have three cupcakes left.' : ''} Here, I will give some back.`);
          for (const k of extra) { let n = have[k] - (want[k] || 0); while (n--) onPlate.splice(onPlate.lastIndexOf(k), 1); }
          g.sfx('whoosh'); drawPlate();
        } else await g.say(c, type === 'sub' ? 'I have three cupcakes left. I need one cookie for each!' : 'I need a few more. Look at my order bubble!', { expr: 'thinking' });
        await plate.to({ x: 520, y: 650, s: 1.2 }, 0.3);
        if (tr.misses >= 2) { if (tr.misses === 2) tr.assist(); bubble.glow(true); if (own) own.forEach((o) => o.glow(true)); await g.say('lulu', 'I will help. Follow the glow!'); }
        mkBell(); guide();
        cust.pose('idle');
        continue;
      }
      const { item } = res;
      bell.remove('none'); mkBell();
      if (onPlate.length >= 10) { item.to({ x: item.hx, y: item.hy }, 0.3).catch(() => {}); await g.say('lulu', 'The plate is full! Ring the bell.'); continue; }
      onPlate.push(item.k); g.sfx('pop'); drawPlate(); mkBell();
      item.remove('none');
      const ns = g.sprite(PASTRY[item.k].art() + HIT(55), { x: item.hx, y: item.hy, s: 1.05, r: 70, pop: true }); ns.k = item.k;
      sources = sources.map((x) => (x === item ? ns : x));
      g.word(W(onPlate.length)).catch(() => {});
      guide();
    }
    bubble.remove(); bell.remove('none'); sources.forEach((s) => s.remove('none')); own && own.forEach((o) => o.remove());
    cust.pose('wave');
    await cust.to(1200, 880, 1.2); cust.remove();
  }
  caseBg.remove('none'); plate.remove();
  lulu.pose('cheer');
  await g.say('lulu', 'Every friend is happy! What a busy bakery. Thank you for helping, {name}!', { expr: 'excited' });
  lulu.pose('idle');
}
const SERVICE_BELL = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-58" y="22" width="116" height="18" rx="9" fill="#b9c3d4"/><path d="M-48 22 Q-48 -38 0 -40 Q48 -38 48 22Z" fill="#ffd65a"/><path d="M-30 6 Q-28 -22 -6 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><rect x="-8" y="-56" width="16" height="16" rx="5" fill="#ffd65a"/></g>`;
function orderBubble(want) {
  const rows = want ? Object.entries(want) : [];
  return `${food('bubbleOrder')}${rows.map(([k, n], r) => `<g transform="translate(0 ${rows.length === 1 ? -10 : -48 + r * 74})">
      <g transform="translate(-88 0)"><circle r="26" fill="#ff9fc4" stroke="${INK}" stroke-width="4"/><text y="10" text-anchor="middle" font-size="32" font-weight="800" fill="${INK}" font-family="Baloo 2">${n}</text></g>
      ${Array.from({ length: n }, (_, i) => `<g transform="translate(${-40 + i * 39} 0) scale(.62)">${PASTRY[k].art()}</g>`).join('')}</g>`).join('')}`;
}

// ---------------- Cookie shapes (records 2-D shapes) ----------------
async function cookieShapes(g, lulu) {
  const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart'];
  const dough = g.sprite(food('dough') + HIT(160), { x: 600, y: 600, s: 1.3, layer: 'back', r: 230 });
  const xs = [345, 472, 600, 728, 855];
  const cutters = SHAPES.map((k, i) => { const s = g.sprite(food('cutter', { kind: k }) + HIT(58), { x: xs[i], y: 330, s: 1.05, r: 70 }); s.k = k; return s; });
  const sidePlate = [];
  const rounds = shuffle(SHAPES).slice(0, 4);
  const who = shuffle(CUSTOMERS).slice(0, 4);
  await g.instruct('lulu', 'Let us make shape cookies! Listen to what each friend wants, and press that cookie cutter into the dough.', { ar: 'اضغطي قالب الشكل المطلوب في العجين' });
  for (let r = 0; r < rounds.length; r++) {
    const shape = rounds[r], c = who[r];
    const cust = g.addActor(c, { x: 1150, y: 880, s: 0.4, dir: 'left' });
    g.sfx('bell'); await cust.to(870, 880, 1.1); cust.face('left');
    const bub = g.sprite(`${food('bubbleOrder')}<g transform="translate(0 -10) scale(1.1)" fill="#fff6c2" stroke="${INK}" stroke-width="5" stroke-dasharray="10 7">${food('shapecookie', { kind: shape }).replace(/fill="#e3b072"/g, 'fill="#fff6c2"')}</g>`, { x: 600, y: 140, s: 0.85, layer: 'front' });
    await g.instruct(c, `May I have a ${shape} cookie, please?`, { ar: `أريد بسكويتة على شكل ${shape}` });
    const tr = track(g, 'math.g.shapes2d');
    for (;;) {
      const { item } = await g.dragTo(cutters, [dough]);
      const at = { x: item.x, y: item.y };
      g.sfx('stamp');
      await item.to({ x: 600, y: 600, s: 1.25 }, 0.25); await item.to({ s: 0.95 }, 0.12); await item.to({ s: 1.1 }, 0.1);
      item.to({ x: item.hx, y: item.hy, s: 1.05 }, 0.35).catch(() => {});
      const ck = g.sprite(food('shapecookie', { kind: item.k, icing: g.pick(['#ff9fc4', '#fff', '#c9a7f5', '#8cc8ff']) }), { x: 600, y: 600, s: 1.2, layer: 'front', pop: true });
      g.fx('sparkle', 600, 600, 8);
      if (item.k === shape) {
        tr.finish(`${shape} cookie`);
        g.sfx('correct');
        await g.say(c, `A ${shape} cookie! Just what I wanted.`, { expr: 'excited' });
        cust.pose('cheer'); await ck.to({ x: 860, y: 720, s: 0.4 }, 0.5); g.sfx('chomp'); ck.remove('none'); g.fx('hearts', 860, 700);
        break;
      }
      tr.miss();
      await g.say(c, `That is a ${item.k} cookie. Yummy, but I asked for a ${shape}!`, { expr: 'thinking' });
      await ck.to({ x: 330 + sidePlate.length * 40, y: 800, s: 0.45 }, 0.4); sidePlate.push(ck);
      if (tr.misses >= 2) { tr.assist(); cutters.find((x) => x.k === shape).glow(true); await g.say('lulu', `This is the ${shape} cutter. It is glowing!`); }
      void at;
    }
    cutters.forEach((x) => x.glow(false)); bub.remove();
    cust.pose('wave'); await cust.to(1200, 880, 1.1); cust.remove();
  }
  if (sidePlate.length) await g.say('lulu', 'And these extra cookies are for us! Yum!');
  sidePlate.forEach((s) => s.remove()); cutters.forEach((s) => s.remove()); dough.remove();
  lulu.pose('cheer'); await g.say('lulu', 'Circles, squares, triangles, stars and hearts. You know your shapes, {name}!', { expr: 'excited' }); lulu.pose('idle');
}
