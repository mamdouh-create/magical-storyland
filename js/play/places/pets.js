// My Little Pets (story link: Bubble Hands). Choose a kitten, puppy, bunny, hamster or duckling and
// care for it with picture tools: feed, water, wash, brush, dress up, play and sleep.
// Gentle by design: there are no hunger meters, timers, penalties or sad pets. The pet is always
// happy to see the child, and nothing happens while the child is away.
import { INK } from '../../art/characters.js';
import { css } from '../kit.js';
import { store } from '../../util.js';
import { PETS, OUTFITS, PET_ITEMS, PET_CSS, petArt } from '../art/pets.js';

const KEY = 'pg:pets';
const HIT = (r = 60) => `<circle r="${r}" fill="transparent" stroke="none"/>`;
const PX = 600, PY = 560, PS = 1.35;
const ICON = (m, vb = '-60 -60 120 120') => `<svg viewBox="${vb}">${m}</svg>`;
const FOODS = ['fish', 'bone', 'carrot', 'seeds', 'peas'];
const FOOD_NAME = { fish: 'fish', bone: 'a bone', carrot: 'a carrot', seeds: 'sunflower seeds', peas: 'peas' };

export default {
  levels: [{ name: 'My Little Pets' }],
  async play(g) {
    css('pets', PET_CSS + `.game[data-game="pets"] .g-tray{gap:6px}.game[data-game="pets"] .g-tray button{width:58px;height:58px;border-radius:18px}
      .pet-fx{pointer-events:none}.pet-bubble{animation:petbub 2.4s ease-in-out infinite}@keyframes petbub{50%{transform:translateY(-6px)}}
      .pet-zzz{animation:petz 2.4s ease-out infinite;opacity:0}@keyframes petz{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(40px,-90px);opacity:0}}
      .pet-night{transition:opacity 1s}`);
    const saved = store.get(KEY, null) || {};
    const st = { kind: PETS[saved.kind] ? saved.kind : null, outfit: saved.outfit || {} };
    const save = () => store.set(KEY, { kind: st.kind, outfit: st.outfit });
    const host = g.addActor('bunny', { x: 300, y: 880, s: 0.34 });

    // ---- the pet ----
    let pet = null;
    const petEl = () => pet.g.querySelector('.pet');
    const drawPet = () => { pet.draw(petArt(st.kind, st.outfit) + `<ellipse cy="10" rx="110" ry="130" fill="transparent" stroke="none"/>`); };
    const mood = async (cls, sec = 1.2) => { const el = petEl(); if (!el) return; el.classList.add(...cls.split(' ')); try { await g.wait(sec); } finally { petEl()?.classList.remove(...cls.split(' ')); } };
    const P = () => PETS[st.kind];
    const happySound = () => g.sfx(P().happy);
    const choosePet = async (first) => {
      const pick = await g.menu(Object.keys(PETS).map((k) => ({ id: k, label: PETS[k].name, art: `<g transform="translate(0 -4) scale(.5)">${petArt(k)}</g>` })),
        first ? 'Which little pet would you like to look after?' : 'Choose a pet!', 'bunny');
      st.kind = pick; save();
      if (pet) pet.remove('none');
      pet = g.sprite('', { x: PX, y: PY, s: PS, layer: 'mid', r: 170, pop: true }); drawPet();
      g.sfx(P().sound);
      mood('hop wag', 1.2).catch(() => {});
      await g.say('bunny', `Hello, little ${P().name}! Your ${P().name} loves you, {name}.`, { expr: 'excited' });
    };

    if (!st.kind) {
      await g.instruct('bunny', 'Welcome to My Little Pets, {name}! You can feed, wash, brush, dress up and play with your very own pet.', { ar: 'أهلًا بك! يمكنك إطعام حيوانك وغسله وتمشيطه وتلبيسه واللعب معه' });
      await choosePet(true);
    } else {
      pet = g.sprite('', { x: PX, y: PY, s: PS, layer: 'mid', r: 170, pop: true }); drawPet();
      g.sfx(P().sound);
      mood('hop wag', 1.2).catch(() => {});
      await g.instruct('bunny', `Look who is here! Your ${P().name} is so happy to see you, {name}!`, { ar: 'حيوانك الأليف سعيد جدًا برؤيتك!' });
    }

    // tickle: tapping the pet while choosing a tool makes it giggle
    let idle = false, giggling = false;
    const petTap = async () => {
      if (!idle || giggling) return; giggling = true;
      g.sfx('giggle'); g.fx('hearts', pet.x, pet.y - 160, 5);
      await mood('giggle happy-eyes open', 0.9).catch(() => {}); giggling = false;
    };
    const onPetDown = (e) => { if (idle) { e.stopPropagation(); petTap(); } };
    pet.g.addEventListener('pointerdown', onPetDown);
    const rebindPet = () => pet.g.addEventListener('pointerdown', onPetDown);

    // ---- tools tray ----
    const TOOLS = [
      ['feed', 'feed', PET_ITEMS.bowl('#ff9fc4', PET_ITEMS.fish)],
      ['water', 'water', PET_ITEMS.bowl('#8cc8ff', PET_ITEMS.water)],
      ['wash', 'wash', PET_ITEMS.sponge],
      ['brush', 'brush', PET_ITEMS.brush],
      ['dress', 'dress up', `<g transform="translate(0 10)">${OUTFITS.hat.party}</g>`],
      ['play', 'play', PET_ITEMS.ball],
      ['sleep', 'sleep', `<path d="M14 -40 A40 40 0 1 0 40 14 A30 30 0 1 1 14 -40Z" fill="#ffe680" stroke="${INK}" stroke-width="5"/>`],
      ['switch', 'choose a pet', `<g transform="scale(.32)">${petArt('kitten')}</g>`],
    ];
    let trayCb = null;
    const showTools = () => g.tray(TOOLS.map(([id, label, art]) => `<button data-t="${id}" aria-label="${label}">${ICON(art)}</button>`).join(''), (b) => trayCb && trayCb(b));
    const nextTool = () => g.hold((res) => { trayCb = (b) => { trayCb = null; res(b.dataset.t); }; });

    let acts = 0;
    await g.say('bunny', 'Tap a picture at the bottom to take care of your pet. You can tickle your pet too!');
    for (;;) {
      showTools(); idle = true;
      const t = await nextTool();
      idle = false;
      g.word(TOOLS.find((x) => x[0] === t)[1]).catch(() => {});
      if (t === 'switch') { await choosePet(false); rebindPet(); continue; }
      g.clearTray();
      if (t === 'feed') await feed(g, pet, P, mood);
      if (t === 'water') await water(g, pet, P, mood);
      if (t === 'wash') await wash(g, pet, P, mood);
      if (t === 'brush') await brush(g, pet, P, mood);
      if (t === 'dress') await dress(g, pet, st, drawPet, save, mood, P);
      if (t === 'play') await play(g, pet, P, mood);
      if (t === 'sleep') await sleep(g, pet, P, mood);
      happySound();
      acts++;
      if (t === 'sleep' || acts % 4 === 0) {
        await g.offerBreak('bunny', t === 'sleep' ? `Your ${P().name} had a lovely nap. Do you want to keep playing, or are you all done? Your ${P().name} will be happy to see you any time.` : `Your ${P().name} is having so much fun! Do you want to keep playing, or are you all done?`);
      }
    }
  },
};

// a sprite that sits in front of the pet and never blocks taps
const fxSprite = (g, markup, o) => g.sprite(markup, { layer: 'front', cls: 'pet-fx', ...o });

// ---------------- feed ----------------
async function feed(g, pet, P, mood) {
  const want = P().food;
  const opts = g.shuffle([want, ...g.shuffle(FOODS.filter((f) => f !== want)).slice(0, 2)]);
  const bowls = opts.map((f, i) => { const b = g.sprite(PET_ITEMS.bowl(['#ff9fc4', '#ffe680', '#8fe3b0'][i], PET_ITEMS[f]) + HIT(64), { x: 420 + i * 180, y: 800, s: 1.1, r: 80, pop: true }); b.f = f; return b; });
  await g.instruct('bunny', `Your ${P().name} is ready for a snack! Which food does a ${P().name} like? Give the bowl to your pet.`, { ar: 'ما الطعام الذي يحبه حيوانك؟ أعطيه الوعاء' });
  bowls.forEach((b) => g.word(FOOD_NAME[b.f]).catch(() => {}));
  let tries = 0;
  for (;;) {
    const { item } = await g.dragTo(bowls, [pet]);
    if (item.f === want) {
      item.locked = true;
      await item.to({ x: pet.x, y: pet.y + 150, s: 1 }, 0.35);
      await g.say('bunny', `${FOOD_NAME[want][0].toUpperCase() + FOOD_NAME[want].slice(1)} for the ${P().name}! Yum!`);
      const el = pet.g.querySelector('.pet'); el.classList.add('eat');
      for (let i = 0; i < 3; i++) { g.sfx('chomp'); await g.wait(0.35); }
      el.classList.remove('eat');
      item.draw(PET_ITEMS.bowl(['#ff9fc4', '#ffe680', '#8fe3b0'][bowls.indexOf(item)]));
      g.fx('hearts', pet.x, pet.y - 170, 8);
      g.sfx(P().happy); await mood('wag purr happy-eyes', 1.2);
      await g.say('bunny', `All gone! Your ${P().name} ${P().verb}. That means thank you!`, { expr: 'excited' });
      break;
    }
    tries++;
    item.to({ x: item.hx, y: item.hy }, 0.35).catch(() => {});
    await mood('open', 0.6).catch(() => {});
    await g.say('bunny', `Sniff sniff! That is ${FOOD_NAME[item.f]}. A ${P().name} likes ${FOOD_NAME[want]} best!`, { expr: 'thinking' });
    if (tries >= 1) bowls.find((b) => b.f === want).glow(true);
  }
  bowls.forEach((b) => b.remove());
}

// ---------------- water ----------------
async function water(g, pet, P, mood) {
  const bowl = g.sprite(PET_ITEMS.bowl('#8cc8ff', `<ellipse cy="10" rx="50" ry="12" fill="#cfe8ff" stroke="none"/>`) + HIT(64), { x: 380, y: 800, s: 1.1, r: 80, pop: true });
  await g.instruct('bunny', 'Fresh water! Give the water bowl to your pet.', { ar: 'أعطي حيوانك وعاء الماء' });
  await g.dragTo([bowl], [pet]);
  bowl.locked = true;
  await bowl.to({ x: pet.x, y: pet.y + 150, s: 1 }, 0.35);
  const el = pet.g.querySelector('.pet'); el.classList.add('eat');
  for (let i = 0; i < 4; i++) { g.sfx('bubble'); await g.wait(0.3); }
  el.classList.remove('eat');
  g.sfx(P().happy); g.fx('sparkle', pet.x, pet.y, 8);
  await g.say('bunny', `Lap, lap, lap! Lots of cool water. Your ${P().name} feels great!`, { expr: 'excited' });
  bowl.remove();
}

// rub with a tool: drag the tool over the pet, or tap the pet (or the tool) again and again
async function rub(g, pet, toolArt, { onStep, steps = 10, at = [380, 800], sound = 'scrub' }) {
  const tool = g.sprite(toolArt + HIT(60), { x: at[0], y: at[1], s: 1.1, r: 70, pop: true });
  let n = 0, dist = 0, last = null, done = null;
  const finished = new Promise((r) => (done = r));
  const step = (x, y) => { if (n >= steps) return; n++; g.sfx(sound); onStep(n, x, y); if (n >= steps) done(); };
  const off = g.draggable(tool, {
    onMove: (sp) => {
      const near = Math.abs(sp.x - pet.x) < 170 && sp.y > pet.y - 230 && sp.y < pet.y + 170;
      if (!near) { last = null; return; }
      if (last) dist += Math.hypot(sp.x - last.x, sp.y - last.y);
      last = { x: sp.x, y: sp.y };
      if (dist > 55) { dist = 0; step(sp.x, sp.y); }
    },
    onDrop: () => { last = null; },
    onTap: () => step(pet.x + g.rand(-90, 90), pet.y + g.rand(-140, 60)),
  });
  const petDown = (e) => { e.stopPropagation(); const p = g.toSvg(e); tool.to({ x: p.x, y: p.y }, 0.15).catch(() => {}); step(p.x, p.y); };
  pet.g.addEventListener('pointerdown', petDown); pet.g.classList.add('tappable');
  const unhook = () => { off(); pet.g.removeEventListener('pointerdown', petDown); pet.g.classList.remove('tappable'); };
  g.cleanups.push(unhook);
  await g.hold((res) => finished.then(res));
  unhook(); tool.remove();
}

// ---------------- wash: sponge bubbles, shower rinse, towel dry, shake ----------------
async function wash(g, pet, P, mood) {
  await g.instruct('bunny', `Bath time! Rub the sponge on your ${P().name} to make bubbles. You can also tap your pet.`, { ar: 'وقت الاستحمام! افركي الإسفنجة على حيوانك لصنع الفقاعات' });
  const bubbles = [];
  await rub(g, pet, PET_ITEMS.sponge, {
    steps: 10,
    onStep: (n, x, y) => {
      for (let i = 0; i < 2; i++) {
        const bx = Math.max(pet.x - 140, Math.min(pet.x + 140, x + g.rand(-40, 40))), by = Math.max(pet.y - 200, Math.min(pet.y + 110, y + g.rand(-40, 30)));
        bubbles.push(fxSprite(g, `<g class="pet-bubble"><circle r="${g.rand(14, 26)}" fill="#fff" fill-opacity=".75" stroke="#8cc8ff" stroke-width="3"/><circle cx="-5" cy="-6" r="4" fill="#fff"/></g>`, { x: bx, y: by, pop: true }));
      }
      if (n === 5) { mood('giggle happy-eyes', 0.6).catch(() => {}); g.sfx('giggle'); }
    },
  });
  await g.say('bunny', `So many bubbles! Your ${P().name} is all soapy.`, { expr: 'excited' });
  // shower
  const shower = g.sprite(PET_ITEMS.shower + HIT(60), { x: 760, y: 260, s: 1.3, r: 80, pop: true });
  await g.instruct('bunny', 'Now rinse the bubbles away. Tap the shower!', { ar: 'انقري على الدش لشطف الفقاعات' });
  await g.tap([shower]);
  g.sfx('splash');
  await shower.to({ x: pet.x + 40, y: pet.y - 260 }, 0.4);
  const drops = [];
  for (let i = 0; i < 14; i++) {
    const d = fxSprite(g, PET_ITEMS.drop, { x: pet.x + g.rand(-110, 100), y: pet.y - 230, s: 1.4 });
    drops.push(d); d.to({ y: pet.y + g.rand(-40, 120) }, 0.6).catch(() => {});
    const b = bubbles.shift(); if (b) { g.sfx('bubble'); b.remove(); }
    await g.wait(0.12);
  }
  bubbles.forEach((b) => b.remove()); bubbles.length = 0;
  await g.wait(0.4); drops.forEach((d) => d.remove('none')); shower.remove();
  await g.say('bunny', 'Splish splash! All clean.');
  // towel
  await g.instruct('bunny', `Now dry your ${P().name} with the fluffy towel. Rub, or tap!`, { ar: 'جففي حيوانك بالمنشفة' });
  await rub(g, pet, PET_ITEMS.towel, { steps: 6, sound: 'scrub', at: [820, 800], onStep: (n, x, y) => g.fx('sparkle', x, y, 3) });
  g.sfx('whoosh');
  await g.say('bunny', 'Shake, shake, shake!');
  const el = pet.g.querySelector('.pet'); el.classList.add('shake');
  for (let i = 0; i < 10; i++) { const d = fxSprite(g, PET_ITEMS.drop, { x: pet.x, y: pet.y - 60 }); const a = g.rand(0, Math.PI * 2); d.to({ x: pet.x + Math.cos(a) * 220, y: pet.y - 60 + Math.sin(a) * 160 }, 0.5).then(() => d.remove('none')).catch(() => {}); }
  g.sfx('splash'); await g.wait(0.9); el.classList.remove('shake');
  g.fx('stars', pet.x, pet.y - 120, 12); g.sfx(P().happy);
  await mood('wag happy-eyes', 1);
  await g.say('bunny', `Your ${P().name} is clean, dry and sparkly!`, { expr: 'excited' });
}

// ---------------- brush ----------------
async function brush(g, pet, P, mood) {
  await g.instruct('bunny', `Brush your ${P().name}'s fur. Move the brush, or tap your pet!`, { ar: 'مشّطي فرو حيوانك' });
  await rub(g, pet, PET_ITEMS.brush, { steps: 8, sound: 'scrub', onStep: (n, x, y) => { g.fx('sparkle', x, y, 3); if (n % 3 === 0) mood('purr happy-eyes', 0.5).catch(() => {}); } });
  g.sfx(P().happy); g.fx('stars', pet.x, pet.y - 120, 10);
  await mood('wag purr happy-eyes', 1);
  await g.say('bunny', `So soft and shiny! Your ${P().name} loves being brushed.`, { expr: 'excited' });
}

// ---------------- dress up (saved) ----------------
async function dress(g, pet, st, drawPet, save, mood, P) {
  const NAMES = { hat: { party: 'a party hat', crown: 'a crown', sun: 'a sun hat' }, bow: { pink: 'a pink bow', blue: 'a blue bow', yellow: 'a yellow bow' }, collar: { red: 'a red collar', blue: 'a blue collar', green: 'a green collar' } };
  const btn = (slot, k) => `<button data-s="${slot}" data-k="${k}" aria-label="${NAMES[slot][k]}">${ICON(OUTFITS[slot][k], slot === 'hat' ? '-70 -90 140 120' : '-60 -40 120 90')}</button>`;
  let cb = null;
  g.tray(`${Object.keys(OUTFITS.hat).map((k) => btn('hat', k)).join('')}${Object.keys(OUTFITS.bow).map((k) => btn('bow', k)).join('')}${Object.keys(OUTFITS.collar).map((k) => btn('collar', k)).join('')}
    <button data-s="none" aria-label="take everything off">${ICON(`<path d="M-30 -10 A32 32 0 1 1 -20 26" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-46 -24 L-30 -10 L-14 -26" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`)}</button>
    <button class="go" data-s="done" aria-label="finished">${ICON(`<path d="M-30 0 L-8 22 L32 -24" fill="none" stroke="#3fbf7f" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`)}</button>`, (b) => cb && cb(b));
  await g.instruct('bunny', `Dress up your ${P().name}! Choose hats, bows and collars.`, { ar: 'لبّسي حيوانك قبعات وفيونكات وأطواق' });
  for (;;) {
    const b = await g.hold((res) => { cb = (x) => { cb = null; res(x); }; });
    const { s, k } = b.dataset;
    if (s === 'done') break;
    if (s === 'none') { st.outfit = {}; drawPet(); save(); g.sfx('whoosh'); await g.say('bunny', 'All off! Ready to try again.'); continue; }
    st.outfit = { ...st.outfit, [s]: st.outfit[s] === k ? undefined : k };
    drawPet(); save(); g.sfx('pop'); g.fx('sparkle', pet.x, pet.y - 120, 6);
    mood('hop', 0.5).catch(() => {});
    g.say('bunny', st.outfit[s] ? `${NAMES[s][k][0].toUpperCase() + NAMES[s][k].slice(1)}!` : 'Taken off.').catch(() => {});
  }
  g.clearTray();
  g.sfx('tada'); g.fx('confetti', pet.x, pet.y - 200);
  await mood('wag hop happy-eyes', 1);
  await g.say('bunny', `Your ${P().name} looks wonderful! I will remember this outfit.`, { expr: 'excited' });
}

// ---------------- play: ball, tickle, squeaky toy ----------------
async function play(g, pet, P, mood) {
  const which = await g.menu([
    { id: 'ball', label: 'Ball', art: `<g transform="scale(1.3)">${PET_ITEMS.ball}</g>` },
    { id: 'tickle', label: 'Tickle', art: `<path d="M0 30 C-50 -6 -24 -48 0 -20 C24 -48 50 -6 0 30Z" fill="#ff9fc4" stroke="${INK}" stroke-width="6"/>` },
    { id: 'squeaky', label: 'Squeaky toy', art: `<g transform="scale(1.2)">${PET_ITEMS.squeaky}</g>` },
  ], 'How shall we play?', 'bunny');
  if (which === 'ball') {
    const ball = g.sprite(PET_ITEMS.ball + HIT(56), { x: 420, y: 800, s: 1.1, r: 70, pop: true });
    const spots = [[340, 470], [860, 480], [720, 760], [420, 640]];
    await g.instruct('bunny', `Throw the ball for your ${P().name}! Tap the ball.`, { ar: 'ارمي الكرة لحيوانك! انقري على الكرة' });
    for (let i = 0; i < 3; i++) {
      await g.tap([ball]);
      const [tx, ty] = spots[i % spots.length];
      g.sfx('boing'); await ball.to({ x: tx, y: ty - 120, s: 0.9 }, 0.3); await ball.to({ x: tx, y: ty }, 0.3); g.sfx('boing');
      const el = pet.g.querySelector('.pet'); el.classList.add('hop', 'wag');
      await pet.to({ x: tx, y: ty - 50 }, 0.6);
      await ball.to({ x: tx, y: ty - 10 }, 0.1);
      g.sfx(P().sound);
      await Promise.all([pet.to({ x: PX, y: PY }, 0.6), ball.to({ x: PX, y: PY + 130 }, 0.6)]);
      el.classList.remove('hop');
      await ball.to({ x: 420, y: 800 }, 0.3);
      el.classList.remove('wag');
      g.fx('hearts', pet.x, pet.y - 160, 5);
      await g.say('bunny', ['Fetch! Your pet brought it back!', 'Again! Again!', 'What a good catch!'][i], { expr: 'excited' });
    }
    ball.remove();
  } else if (which === 'tickle') {
    await g.instruct('bunny', `Tickle your ${P().name}! Tap your pet five times.`, { ar: 'دغدغي حيوانك! انقري عليه خمس مرات' });
    for (let i = 1; i <= 5; i++) {
      await g.tap([pet], { hint: i === 1 });
      g.sfx('giggle'); g.fx('hearts', pet.x + g.rand(-60, 60), pet.y - 150, 4);
      mood('giggle happy-eyes open', 0.6).catch(() => {});
      await g.word(['one', 'two', 'three', 'four', 'five'][i - 1], 'bunny');
    }
    await g.say('bunny', 'Hee hee hee! That tickles!', { expr: 'excited' });
  } else {
    const toy = g.sprite(PET_ITEMS.squeaky + HIT(56), { x: 820, y: 800, s: 1.1, r: 70, pop: true });
    await g.instruct('bunny', 'Squeeze the squeaky toy! Tap it.', { ar: 'اضغطي اللعبة لتصدر صوتًا' });
    for (let i = 0; i < 4; i++) {
      await g.tap([toy], { hint: i === 0 });
      g.sfx('squeak'); toy.to({ s: 0.9 }, 0.08).then(() => toy.to({ s: 1.1 }, 0.12)).catch(() => {});
      await mood(i % 2 ? 'wag open' : 'hop wag', 0.6);
    }
    await g.say('bunny', `Squeak, squeak! Your ${P().name} loves that toy!`, { expr: 'excited' });
    toy.remove();
  }
}

// ---------------- sleep (a natural stopping point) ----------------
async function sleep(g, pet, P, mood) {
  const bed = g.sprite(PET_ITEMS.bed + HIT(100), { x: 600, y: 800, s: 1.2, layer: 'back', r: 150, pop: true });
  await g.instruct('bunny', `Your ${P().name} is a little sleepy. Tap the bed!`, { ar: 'حيوانك يشعر بالنعاس. انقري على السرير' });
  await g.tap([bed]);
  g.sfx('yawn');
  await pet.to({ x: 600, y: 700, s: 0.9 }, 0.8);
  const el = pet.g.querySelector('.pet'); el.classList.add('sleep');
  const blanket = fxSprite(g, PET_ITEMS.blanket, { x: 600, y: 790, s: 1.1, pop: true });
  const night = g.sprite(`<rect x="-400" y="-600" width="2000" height="2100" fill="#1f1640" opacity=".45"/>`, { x: 0, y: 0, layer: 'back', cls: 'pet-fx pet-night' });
  night.g.parentNode.prepend(night.g);
  const zzz = [0, 1, 2].map((i) => fxSprite(g, `<g class="pet-zzz" style="animation-delay:${i * 0.8}s">${PET_ITEMS.zzz}</g>`, { x: 660, y: 600 }));
  g.music('bedtime');
  await g.say('bunny', `Shh. Night night, little ${P().name}. Sweet dreams.`, { expr: 'happy' });
  await g.wait(3);
  await g.say('bunny', 'When you are ready, tap your pet to wake up gently.');
  await g.tap([pet], { hint: false });
  g.music('kitty');
  zzz.forEach((z) => z.remove('none')); night.remove('none'); blanket.remove();
  el.classList.remove('sleep');
  g.sfx('yawn');
  await pet.to({ x: PX, y: PY, s: PS }, 0.7);
  bed.remove();
  g.sfx(P().happy); await mood('hop wag happy-eyes', 1);
  await g.say('bunny', `Good morning! Your ${P().name} feels happy and rested.`, { expr: 'excited' });
}
