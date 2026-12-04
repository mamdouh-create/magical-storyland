// Magic Seed Garden (story link: The Magical Little Seed).
// Plant a seed, give it water (drag or tap the watering can, then the pot) and sunlight
// (push the cloud away from the sun), and watch every growth stage animate.
// Plants never die: a thirsty or shady plant just droops until it gets what it needs.
import { INK } from '../../art/characters.js';
import { css, NUMBER_WORDS } from '../kit.js';

css('plant-grow', `
.pg-plant { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .8s cubic-bezier(.3,1.5,.5,1); }
.pg-droop .pg-plant { transform: rotate(14deg) scaleY(.86); }
.pg-grow { animation: pgGrow .9s cubic-bezier(.2,1.5,.4,1); transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes pgGrow { from { transform: scale(.6, .3); } }
.pg-drop { animation: pgDrop .7s linear infinite; }
@keyframes pgDrop { from { transform: translateY(0); opacity: 1; } to { transform: translateY(90px); opacity: 0; } }
.pg-beam { animation: twinkle 1.2s ease-in-out infinite; }
`);

const HIT = '<circle r="70" fill="#fff" fill-opacity="0.001"/>';
const pot = (inner, color = '#e08a5a') => `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-62 0 L-48 80 L48 80 L62 0Z" fill="${color}"/><rect x="-70" y="-14" width="140" height="24" rx="8" fill="#f0a070"/><ellipse cy="-12" rx="60" ry="10" fill="#7a4f2b"/></g><g class="pg-plant">${inner}</g>`;
// flower stages 0 seed .. 4 flower; kind changes the top
function plantArt(stage, kind = 'flower', color = '#ff9fc4') {
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  if (stage === 0) return `<g ${S}><ellipse cy="-18" rx="12" ry="9" fill="#b07a52"/></g>`;
  const h = [0, 40, 110, 170, 200][Math.min(stage, 4)];
  let s = `<g ${S}><path d="M0 -14 Q-6 ${-h / 2} 0 ${-h}" fill="none" stroke="#4fae6a" stroke-width="9"/>`;
  s += `<ellipse cx="-20" cy="${-Math.min(h, 60) * 0.6}" rx="20" ry="10" fill="#6fd38a" transform="rotate(30 -20 ${-Math.min(h, 60) * 0.6})"/><ellipse cx="20" cy="${-Math.min(h, 60) * 0.7}" rx="20" ry="10" fill="#6fd38a" transform="rotate(-30 20 ${-Math.min(h, 60) * 0.7})"/>`;
  if (stage >= 2) s += `<ellipse cx="-24" cy="${-h * 0.62}" rx="26" ry="12" fill="#6fd38a" transform="rotate(25 -24 ${-h * 0.62})"/><ellipse cx="24" cy="${-h * 0.72}" rx="26" ry="12" fill="#6fd38a" transform="rotate(-25 24 ${-h * 0.72})"/>`;
  if (stage === 3) s += kind === 'sunflower' ? `<circle cy="${-h - 8}" r="20" fill="#9ee08a"/>` : `<ellipse cy="${-h - 14}" rx="14" ry="22" fill="${color}"/><path d="M-12 ${-h - 2} Q0 ${-h - 12} 12 ${-h - 2}" fill="#6fd38a"/>`;
  if (stage >= 4) {
    if (kind === 'sunflower') s += `<g transform="translate(0 ${-h - 10})"><g class="spin-slow">${Array.from({ length: 12 }, (_, i) => `<ellipse cy="-36" rx="10" ry="20" fill="#ffd65a" transform="rotate(${i * 30})"/>`).join('')}</g><circle r="24" fill="#a0683e"/></g>`;
    else s += `<g transform="translate(0 ${-h - 10})"><g class="spin-slow">${Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 26).toFixed(1)}" cy="${(Math.sin(a) * 26).toFixed(1)}" r="20" fill="${color}"/>`; }).join('')}</g><circle r="16" fill="#ffd65a"/></g>`;
  }
  return s + '</g>';
}
function vegArt(stage, kind) { // in a garden bed: carrot or pumpkin
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  if (stage === 0) return `<g ${S}><ellipse cy="-6" rx="10" ry="7" fill="#b07a52"/></g>`;
  if (kind === 'carrot') {
    const leaves = `<path d="M0 -6 Q-14 ${-20 - stage * 12} -8 ${-26 - stage * 14} M0 -6 Q0 ${-30 - stage * 14} 2 ${-34 - stage * 16} M0 -6 Q14 ${-20 - stage * 12} 10 ${-26 - stage * 14}" fill="none" stroke="#4fae6a" stroke-width="8"/>`;
    return `<g ${S}>${stage >= 3 ? `<path d="M-14 -6 L0 50 L14 -6Z" fill="#ff8a3d"/>` : ''}${leaves}</g>`;
  }
  const vine = `<path d="M-40 -4 Q-20 -24 0 -6 Q20 -26 40 -6" fill="none" stroke="#4fae6a" stroke-width="7"/><ellipse cx="-24" cy="-22" rx="16" ry="10" fill="#6fd38a"/>`;
  if (stage === 1) return `<g ${S}><path d="M0 -4 V-24" stroke="#4fae6a" stroke-width="7"/><ellipse cx="-10" cy="-26" rx="12" ry="7" fill="#6fd38a"/><ellipse cx="10" cy="-26" rx="12" ry="7" fill="#6fd38a"/></g>`;
  if (stage === 2) return `<g ${S}>${vine}<circle cx="16" cy="-24" r="10" fill="#ffd65a"/></g>`;
  return `<g ${S}>${vine}<ellipse cx="14" cy="-28" rx="${stage >= 4 ? 34 : 20}" ry="${stage >= 4 ? 26 : 16}" fill="${stage >= 4 ? '#ff9a3d' : '#9ee08a'}"/><path d="M14 -52 v-10" stroke="#4fae6a" stroke-width="6"/></g>`;
}
function treeArt(stage) {
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
  if (stage === 0) return `<g ${S}><ellipse cy="-14" rx="12" ry="9" fill="#8a5a3b"/></g>`;
  if (stage === 1) return `<g ${S}><path d="M0 -10 V-50" stroke="#4fae6a" stroke-width="8"/><ellipse cx="-12" cy="-52" rx="14" ry="8" fill="#6fd38a"/><ellipse cx="12" cy="-56" rx="14" ry="8" fill="#6fd38a"/></g>`;
  const scale = stage === 2 ? 0.55 : 1;
  const crown = `<circle cx="-50" cy="-150" r="56" fill="#6fd38a"/><circle cx="50" cy="-150" r="56" fill="#6fd38a"/><circle cy="-200" r="66" fill="#7fe0a0"/>`;
  const extra = stage === 4 ? Array.from({ length: 12 }, (_, i) => `<circle cx="${-80 + (i * 37) % 160}" cy="${-230 + ((i * 53) % 120)}" r="9" fill="#ffd1e3"/>`).join('')
    : stage >= 5 ? Array.from({ length: 7 }, (_, i) => `<circle cx="${-75 + (i * 41) % 150}" cy="${-220 + ((i * 47) % 110)}" r="14" fill="#ff5a6e"/>`).join('') : '';
  return `<g ${S} transform="scale(${scale})"><path d="M-16 0 L-10 -120 L10 -120 L16 0Z" fill="#b07a52"/><g class="sway" style="transform-origin:0 -120px">${crown}${extra}</g></g>`;
}
const canArt = `${HIT}<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-40 -30 H30 V40 H-40Z" fill="#5ab0ff"/><path d="M30 -10 L72 -40 L78 -32 L36 6" fill="#5ab0ff"/><path d="M-40 -14 Q-70 -14 -66 16 Q-62 30 -40 26" fill="none" stroke-width="7"/><ellipse cx="76" cy="-38" rx="8" ry="12" fill="#cfe8ff" transform="rotate(-35 76 -38)"/></g>`;
const cloudArt = `${HIT}<g stroke="${INK}" stroke-width="5"><path d="M-80 20 Q-100 20 -96 0 Q-100 -30 -64 -28 Q-56 -62 -14 -54 Q14 -78 46 -48 Q92 -54 88 -16 Q110 6 82 20Z" fill="#e8eef8"/></g><circle cx="-20" cy="-6" r="4" fill="${INK}"/><circle cx="20" cy="-6" r="4" fill="${INK}"/>`;
const seedArt = `${HIT}<g stroke="${INK}" stroke-width="4"><path d="M-40 40 L-34 -30 L34 -30 L40 40Z" fill="#fff3c4"/><path d="M-34 -30 L0 -40 L34 -30" fill="#ffe08a"/>${[[-14, 10], [8, 0], [14, 22], [-6, 26]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="10" fill="#b07a52"/>`).join('')}</g>`;
const cardArt = (inner, n) => `<rect x="-62" y="-80" width="124" height="160" rx="18" fill="#fff" stroke="${INK}" stroke-width="5"/><g transform="translate(0 60) scale(.42)">${inner}</g>${n != null ? '' : ''}`;

export default {
  levels: [
    { name: 'Grow a flower', type: 'grow' },
    { name: 'What does it need?', type: 'needs' },
    { name: 'Growing in order', type: 'order', kind: 'flower' },
    { name: 'Vegetable garden', type: 'veg' },
    { name: 'The apple tree', type: 'tree' },
  ],
  levelArt: (lv, i) => `<g transform="translate(0 30) scale(.45)">${lv.type === 'tree' ? treeArt(5) : lv.type === 'veg' ? vegArt(4, 'carrot') + `<g transform="translate(60 0)">${vegArt(4, 'pumpkin')}</g>` : pot(plantArt(i === 0 ? 4 : i === 1 ? 2 : 3))}</g>`,

  async play(g, lv) {
    g.setEnv('garden');
    const ollie = g.addActor('ollie', { x: 330, y: 930, s: 0.38 });
    if (lv.type === 'grow') return growFlower(g, ollie);
    if (lv.type === 'needs') return needs(g, ollie);
    if (lv.type === 'order') return order(g, ollie, false);
    if (lv.type === 'veg') return veg(g, ollie);
    return appleTree(g, ollie);
  },
};

// helpers ---------------------------------------------------------------
function sky(g) {
  const sun = g.prop('sun', {}, { x: 790, y: 150, s: 0.9, layer: 'back' });
  const cloud = g.sprite(cloudArt, { x: 790, y: 160, s: 1.15, layer: 'front', r: 110 });
  return { sun, cloud };
}
async function water(g, can, target, plantSp) {
  const x0 = can.hx ?? can.x, y0 = can.hy ?? can.y;
  await can.to({ x: target.x - 70, y: target.y - 230, rot: -30 }, 0.5);
  g.sfx('splash');
  const drops = g.sprite(Array.from({ length: 6 }, (_, i) => `<g class="pg-drop" style="animation-delay:-${(i * 0.12).toFixed(2)}s"><path d="M${-10 + (i % 3) * 10} ${i * 4} q-6 10 0 14 q6 -4 0 -14Z" fill="#5ab0ff"/></g>`).join(''), { x: target.x - 4, y: target.y - 200, layer: 'fx' });
  await g.wait(1.2); drops.remove('none');
  await can.to({ x: x0, y: y0, rot: 0 }, 0.5);
}
async function shine(g, cloud, target) {
  g.sfx('whoosh');
  await cloud.to({ x: cloud.x + 260, y: cloud.y - 40 }, 1);
  const beam = g.sprite(`<path class="pg-beam" d="M0 0 L${target.x - 790 - 60} ${target.y - 150 - 160} L${target.x - 790 + 60} ${target.y - 150 - 160}Z" fill="#fff6a8" opacity=".55"/>`, { x: 790, y: 150, layer: 'back' });
  g.sfx('sparkle'); await g.wait(1.2); beam.remove('none');
}
async function grow(g, sp, markup) { sp.draw(markup); sp.art.querySelector('.pg-plant')?.classList.add('pg-grow'); g.sfx('grow'); g.fx('sparkle', sp.x, sp.y - 120, 10); await g.wait(0.9); }
// one guided step: child must bring the right helper (by drag or tap-tap)
async function step(g, tools, target, want, skill, hint) {
  const tr = g.attempt(skill);
  for (;;) {
    g.__auto = () => ({ drag: [tools.find((t) => t.need === want), target] });
    let picked;
    if (want === 'light') { // tap the cloud or drag anything onto the plant
      const cloud = tools.find((t) => t.need === 'light');
      g.__auto = () => ({ tap: cloud });
      picked = await Promise.race([g.tap([cloud]), g.dragTo(tools.filter((t) => t.need !== 'light'), [target]).then((r) => r.item)]);
    } else picked = (await g.dragTo(tools.filter((t) => t.need !== 'light'), [target])).item;
    if (picked.need === want) { tr.done(want); return picked; }
    tr.miss(); g.nope(picked); if (picked.hx != null) picked.to({ x: picked.hx, y: picked.hy }, 0.4).catch(() => {});
    if (tr.misses === 1) await g.say('ollie', picked.wrong || hint, { expr: 'thinking' });
    else { tr.assist(); const r = tools.find((t) => t.need === want); r.glow(true); await g.say('ollie', 'Try the glowing one!'); setTimeout(() => r.glow(false), 2500); }
  }
}

async function growFlower(g, ollie) {
  const { cloud } = sky(g); cloud.need = 'light';
  const p = g.sprite(pot(''), { x: 600, y: 640, s: 1.1, layer: 'mid', r: 150 });
  const seeds = g.sprite(seedArt, { x: 440, y: 330, s: 1 }); seeds.need = 'seed';
  const can = g.sprite(canArt, { x: 830, y: 450, s: 1 }); can.need = 'water';
  const tools = [seeds, can, cloud];
  g.rounds(5);
  await g.instruct('ollie', 'Let us grow a flower! First, put a seed in the soil. Drag the seed packet to the pot, or tap it and then tap the pot.', { ar: 'لنزرع زهرة! ضعي البذرة في التراب' });
  await step(g, tools, p, 'seed', 'sci.plants', 'A plant starts from a seed. Find the seed packet!');
  await seeds.to({ x: seeds.hx, y: seeds.hy }, 0.3); await grow(g, p, pot(plantArt(0))); g.roundDone();
  await g.say('ollie', 'The seed is snug in the soil. Soil gives the plant food. Now the seed is thirsty!');
  const seq = [['water', 1, 'Give it some water! Use the watering can.'], ['light', 2, 'Plants need sunlight too. Tap the cloud to let the sun shine!'], ['water', 3, 'More water, please!'], ['light', 4, 'One more sunny moment. Move the cloud!']];
  for (const [need, stage, line] of seq) {
    if (need === 'light') { cloud.set({ x: 790, y: 160 }); }
    await g.instruct('ollie', line, { ar: need === 'water' ? 'اسقي النبتة بالماء' : 'دعي الشمس تشرق على النبتة' });
    await step(g, tools, p, need, 'sci.k.needs', need === 'water' ? 'Plants drink water. Find the watering can!' : 'Plants need light from the sun. Look up in the sky!');
    if (need === 'water') await water(g, can, p); else await shine(g, cloud, p);
    await grow(g, p, pot(plantArt(stage))); g.roundDone();
    await g.say('ollie', ['', 'Look! A tiny sprout!', 'More leaves! The leaves drink in the sunlight.', 'A flower bud!', 'It bloomed! A beautiful flower!'][stage], { expr: 'excited' });
  }
  await g.say('ollie', 'Plants need water, sunlight, soil and air. You gave it all of them, {name}!');
}

async function needs(g, ollie) {
  // experiment: one plant in a dark cupboard droops until it gets light; one dry plant droops until watered
  const { cloud } = sky(g); cloud.need = 'light';
  const shade = g.sprite(`<rect x="-120" y="-260" width="240" height="370" rx="18" fill="#7a5cb4" fill-opacity=".55" stroke="${INK}" stroke-width="5"/>`, { x: 430, y: 640, layer: 'front' });
  const a = g.sprite(pot(plantArt(2)), { x: 430, y: 640, s: 0.95, cls: 'pg-droop', r: 140 });
  const b = g.sprite(pot(plantArt(2), '#c97a4a'), { x: 770, y: 640, s: 0.95, cls: 'pg-droop', r: 140 });
  const can = g.sprite(canArt, { x: 330, y: 330, s: 0.95 }); can.need = 'water';
  const car = g.sprite(HIT + g.art('toy', {}), { x: 520, y: 300, s: 0.9 }); car.need = 'toy'; car.wrong = 'A teddy is cuddly, but plants do not need toys! What else could help?';
  const sock = g.sprite(HIT + g.art('sock', {}), { x: 660, y: 330, s: 0.9 }); sock.need = 'sock'; sock.wrong = 'A sock keeps feet warm, but a plant cannot use it. Try something else!';
  const tools = [can, car, sock, cloud];
  g.rounds(4);
  await g.instruct('ollie', 'Oh no! Two droopy plants. Let us be scientists and find out what each one needs.', { ar: 'لنكتشف ماذا تحتاج النباتات' });
  await g.say('ollie', 'This plant is in a dark cupboard. Its soil is wet. What does it need? Try things on it!');
  await step(g, tools, a, 'light', 'sci.k.needs', 'It is too dark in there. Plants need light! Tap the cloud to let the sun in.');
  shade.to({ y: 1300 }, 0.8).then(() => shade.remove('none')).catch(() => {}); await shine(g, cloud, a); a.g.classList.remove('pg-droop'); await grow(g, a, pot(plantArt(3))); g.roundDone();
  await g.say('ollie', 'It needed light! Now it is standing tall.', { expr: 'excited' });
  cloud.set({ x: 790, y: 160 });
  await g.say('ollie', 'This one gets lots of sun, but its soil is dry and cracked. What does it need?');
  await step(g, tools, b, 'water', 'sci.k.needs', 'Dry soil means a thirsty plant!');
  await water(g, can, b); b.g.classList.remove('pg-droop'); await grow(g, b, pot(plantArt(3), '#c97a4a')); g.roundDone();
  await g.say('ollie', 'Water fixed it!', { expr: 'excited' });
  await g.say('ollie', 'Now both plants need a little more sunshine to bloom. Move the cloud!');
  await step(g, tools, b, 'light', 'sci.k.sun', 'The sun warms and lights the plants.');
  await shine(g, cloud, b); await grow(g, a, pot(plantArt(4, 'flower', '#c9a7f5'))); await grow(g, b, pot(plantArt(4, 'sunflower'), '#c97a4a')); g.roundDone();
  await order(g, ollie, true);
  g.roundDone();
}

async function order(g, ollie, mini) {
  // drag stage cards into the slots in order: seed, sprout, leaves, bud, flower
  const n = mini ? 3 : 5;
  const stages = mini ? [0, 2, 4] : [0, 1, 2, 3, 4];
  const names = ['a seed', 'a sprout', 'leaves', 'a bud', 'a flower'];
  if (!mini) g.rounds(n);
  const old = mini ? g.sprite('<rect x="-600" y="-500" width="1200" height="1000" fill="#fff" fill-opacity=".85"/>', { x: 600, y: 450, layer: 'front' }) : null;
  const gap = mini ? 200 : 136;
  const slots = stages.map((st, i) => { const s = g.sprite(`<rect x="-60" y="-78" width="120" height="156" rx="18" fill="#fff6c2" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/><text y="110" text-anchor="middle" font-size="34" font-weight="800" fill="${INK}" font-family="Baloo 2">${i + 1}</text>`, { x: 600 - ((n - 1) * gap) / 2 + i * gap, y: 640, s: mini ? 1 : 0.92, layer: 'ui', r: 80 }); s.want = st; return s; });
  const cards = g.shuffle(stages).map((st, i) => { const c = g.sprite(cardArt(pot(plantArt(st)), st), { x: 600 - ((n - 1) * gap) / 2 + i * gap, y: 330, s: mini ? 1 : 0.92, layer: 'ui', r: 80, pop: true }); c.st = st; return c; });
  await g.instruct('ollie', mini ? 'Now put the pictures in order. What happened first, next and last?' : 'Here is how a plant grows, but the pictures are mixed up! Put them in order, from seed to flower.', { ar: 'رتبي مراحل نمو النبتة' });
  let next = 0;
  g.__auto = () => { const s = slots[next]; return s ? { drag: [cards.find((c) => c.st === s.want), s] } : null; };
  while (next < n) {
    const tr = g.attempt('sci.plants');
    for (;;) {
      const { item, target } = await g.dragTo(cards.filter((c) => !c.locked), [slots[next]]);
      if (item.st === slots[next].want) {
        item.locked = true; item.g.style.pointerEvents = 'none'; await item.to({ x: target.x, y: target.y }, 0.3); g.yes(item); tr.done('stage ' + item.st);
        await g.say('ollie', `${['First', 'Next', 'Then', 'Then', 'Last'][mini ? [0, 1, 4][next] : next]}, ${names[item.st]}.`); next++; if (!mini) g.roundDone(); break;
      }
      tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
      if (tr.misses === 1) await g.say('ollie', next === 0 ? 'What does every plant start as? Something tiny you put in the soil!' : `What comes after ${names[slots[next - 1].want]}?`, { expr: 'thinking' });
      else { tr.assist(); cards.find((c) => c.st === slots[next].want).glow(true); await g.say('ollie', 'This glowing picture comes next.'); }
    }
  }
  cards.forEach((c) => c.glow(false));
  await g.wait(0.6);
  if (mini) { [...slots, ...cards, old].forEach((s) => s.remove('none')); }
}

async function veg(g, ollie) {
  const { cloud } = sky(g); cloud.need = 'light';
  const beds = [['carrot', 430, 3], ['pumpkin', 770, 2]].map(([kind, x, count]) => {
    const bed = g.sprite(`<rect x="-150" y="-30" width="300" height="90" rx="26" fill="#8a5a3b" stroke="${INK}" stroke-width="5"/><path d="M-130 0 H130 M-130 26 H130" stroke="#6b4428" stroke-width="5"/>${HIT}`, { x, y: 640, layer: 'back', r: 150 });
    Object.assign(bed, { kind, count, plants: [] }); return bed;
  });
  const can = g.sprite(canArt, { x: 600, y: 470, s: 0.85 }); can.need = 'water';
  g.rounds(4);
  await g.instruct('ollie', 'Welcome to the vegetable garden! Let us plant carrots and pumpkins.', { ar: 'لنزرع الجزر واليقطين' });
  for (const bed of beds) {
    const packet = g.sprite(seedArt + `<g transform="translate(0 -60) scale(.4)">${bed.kind === 'carrot' ? g.art('carrot') : g.art('pumpkin')}</g>`, { x: bed.x, y: 330, s: 0.95 });
    await g.instruct('ollie', `Plant ${NUMBER_WORDS[bed.count]} ${bed.kind} seeds. Tap the bed ${NUMBER_WORDS[bed.count]} times, or drag the seeds in.`, { ar: `ازرعي ${bed.count} بذور` });
    const tr = g.attempt('math.cc.count-10');
    for (let i = 0; i < bed.count; i++) {
      g.__auto = () => ({ tap: bed });
      const hit = await Promise.race([g.tap([bed]), g.dragTo([packet], [bed]).then(() => packet.to({ x: packet.hx, y: packet.hy }, 0.3).then(() => bed))]);
      const px = bed.x - 90 + (180 / Math.max(1, bed.count - 1)) * i;
      const pl = g.sprite(vegArt(0, bed.kind), { x: bed.count === 1 ? bed.x : px, y: bed.y - 6, s: 1.1, layer: 'mid' }); bed.plants.push(pl);
      g.sfx('pop'); g.word(NUMBER_WORDS[i + 1]).catch(() => {}); await g.wait(0.4);
    }
    tr.done(`planted ${bed.count}`); packet.remove(); g.roundDone();
  }
  for (let stage = 1; stage <= 4; stage++) {
    const need = stage % 2 ? 'water' : 'light';
    if (need === 'light') cloud.set({ x: 790, y: 160 });
    await g.instruct('ollie', need === 'water' ? 'The garden is thirsty! Water the beds.' : 'Let the sun shine on the garden!');
    const target = beds[stage % 2];
    await step(g, [can, cloud], target, need, 'sci.k.needs', need === 'water' ? 'Plants drink water!' : 'Plants need sunlight!');
    if (need === 'water') await water(g, can, target); else await shine(g, cloud, target);
    for (const bed of beds) bed.plants.forEach((p) => p.draw(`<g class="pg-grow">${vegArt(stage, bed.kind)}</g>`));
    g.sfx('grow');
    if (stage === 2) g.roundDone();
  }
  await g.say('ollie', 'The vegetables are ready! Tap each carrot to pull it out, and count with me.');
  const carrots = beds[0].plants; let k = 0;
  while (k < carrots.length) { g.__auto = () => ({ tap: carrots.find((c) => !c.pulled) }); const c = await g.tap(carrots.filter((x) => !x.pulled)); c.pulled = true; g.sfx('boing'); await c.to({ y: c.y - 120 }, 0.4); k++; await g.word(NUMBER_WORDS[k]); }
  g.roundDone();
  await g.say('ollie', `${NUMBER_WORDS[carrots.length]} crunchy carrots and ${NUMBER_WORDS[beds[1].count]} big pumpkins! Yum!`, { expr: 'excited' });
}

async function appleTree(g, ollie) {
  const { cloud } = sky(g); cloud.need = 'light';
  const t = g.sprite(`${HIT}${treeArt(0)}`, { x: 620, y: 760, s: 1, r: 160 });
  g.sprite(`<ellipse rx="170" ry="26" fill="#7a4f2b" stroke="${INK}" stroke-width="5"/>`, { x: 620, y: 770, layer: 'back' });
  const can = g.sprite(canArt, { x: 380, y: 420, s: 0.9 }); can.need = 'water';
  g.rounds(5);
  await g.instruct('ollie', 'Did you know a big apple tree grows from one tiny seed? Let us help it grow, season by season.', { ar: 'شجرة التفاح تنمو من بذرة صغيرة' });
  const lines = ['A sprout pops up!', 'Now it is a little young tree, called a sapling.', 'Years later, a big tall tree!', 'In spring, pink blossoms!', 'The blossoms turn into apples!'];
  for (let stage = 1; stage <= 5; stage++) {
    const need = stage % 2 ? 'water' : 'light';
    if (need === 'light') cloud.set({ x: 790, y: 160 });
    await g.instruct('ollie', need === 'water' ? 'Give the tree water.' : 'Move the cloud so the sun can shine.');
    await step(g, [can, cloud], t, need, 'sci.k.needs', need === 'water' ? 'Trees drink water too!' : 'Trees need sunlight!');
    if (need === 'water') await water(g, can, { x: t.x, y: t.y - 60 }); else await shine(g, cloud, { x: t.x, y: t.y - 100 });
    t.draw(`${HIT}<g class="pg-grow">${treeArt(stage)}</g>`); g.sfx('grow'); g.fx('sparkle', t.x, t.y - 200);
    await g.say('ollie', lines[stage - 1], { expr: 'excited' }); g.roundDone();
  }
  await g.say('ollie', 'And inside every apple there are new seeds. The circle starts again!');
}
