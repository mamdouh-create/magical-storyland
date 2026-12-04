// Animal Homes. Drag (or tap, then tap a home) each animal to where it lives: ocean, pond,
// forest, farm, nest in the sky, icy arctic, sunny desert. Each animal moves in its own way
// when it arrives (fish swim, birds fly, frogs hop). Grade 1 level: babies find their parents.
import { INK } from '../../art/characters.js';
import { css } from '../kit.js';
import { animal, ANIMAL_NAMES } from '../art/animals.js';

css('habitats', `
.hab-swim { animation: habSwim 3s ease-in-out infinite alternate; }
@keyframes habSwim { from { transform: translateX(-26px); } to { transform: translateX(26px) ; } }
.hab-hop { animation: habHop 1.4s cubic-bezier(.3,0,.3,1) infinite; }
@keyframes habHop { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-26px); } }
.hab-wave { animation: habWave 3s ease-in-out infinite alternate; }
@keyframes habWave { to { transform: translateX(-30px); } }
`);

const HOMES = {
  ocean: { name: 'the ocean', motion: 'hab-swim', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#3f9fe0"/><g class="hab-wave"><path d="M${-w / 2 - 30} ${-h / 2 + 30} ${Array.from({ length: 8 }, (_, i) => `q20 -18 40 0`).join(' ')}" fill="none" stroke="#bfe6ff" stroke-width="7"/></g><path d="M${-w / 2 + 20} ${h / 2 - 20} q10 -40 0 -60 M${w / 2 - 30} ${h / 2 - 16} q-10 -36 4 -54" fill="none" stroke="#3fbf7f" stroke-width="8"/>` },
  pond: { name: 'the pond', motion: 'hab-hop', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#9ee08a"/><ellipse cy="${h * 0.12}" rx="${w * 0.42}" ry="${h * 0.3}" fill="#6cc4f0"/><ellipse cx="${-w * 0.18}" cy="${h * 0.14}" rx="26" ry="12" fill="#6fd38a"/><ellipse cx="${w * 0.2}" cy="${h * 0.22}" rx="22" ry="10" fill="#6fd38a"/><path d="M${w * 0.36} ${-h * 0.1} v-50 M${w * 0.4} ${-h * 0.1} v-40" stroke="#5fb877" stroke-width="6"/><ellipse cx="${w * 0.36}" cy="${-h * 0.1 - 56}" rx="6" ry="14" fill="#a0683e"/>` },
  forest: { name: 'the forest', motion: '', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#c9f0c4"/>${[-0.32, 0, 0.32].map((f, i) => `<g transform="translate(${w * f} ${-h * 0.05 + (i % 2) * 14})"><rect x="-8" y="10" width="16" height="60" fill="#a0683e"/><path d="M0 -70 L44 20 H-44Z" fill="${i % 2 ? '#3fae6a' : '#4fc27a'}"/></g>`).join('')}` },
  farm: { name: 'the farm', motion: '', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#c8f0b0"/><g transform="translate(${-w * 0.22} ${-h * 0.12})"><path d="M-46 0 L0 -40 L46 0Z" fill="#ff6f6f"/><rect x="-40" y="0" width="80" height="60" fill="#e0574f"/><rect x="-14" y="22" width="28" height="38" fill="#fff"/></g><path d="M${-w / 2 + 10} ${h * 0.32} H${w / 2 - 10} M${-w / 2 + 10} ${h * 0.2} H${w / 2 - 10}" stroke="#fff" stroke-width="7"/>${[-0.4, -0.2, 0, 0.2, 0.4].map((f) => `<rect x="${w * f - 5}" y="${h * 0.12}" width="10" height="${h * 0.28}" fill="#fff"/>`).join('')}` },
  nest: { name: 'a nest in a tree', motion: '', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#bfe6ff"/><path d="M${-w / 2} ${h * 0.1} Q0 ${h * 0.02} ${w / 2} ${-h * 0.08}" fill="none" stroke="#a0683e" stroke-width="16"/><circle cx="${w * 0.3}" cy="${-h * 0.25}" r="${h * 0.22}" fill="#6fd38a"/><g transform="translate(0 ${h * 0.12})"><path d="M-48 -6 Q0 44 48 -6Z" fill="#c69060"/></g>` },
  arctic: { name: 'the icy arctic', motion: '', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#dff1ff"/><path d="M${-w / 2 + 10} ${h * 0.2} L${-w * 0.2} ${-h * 0.2} L0 ${h * 0.1} L${w * 0.24} ${-h * 0.3} L${w / 2 - 10} ${h * 0.2}Z" fill="#fff"/><rect x="${-w / 2}" y="${h * 0.2}" width="${w}" height="${h * 0.3}" rx="20" fill="#7cc8f0"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${-w * 0.4 + i * w * 0.2}" cy="${-h * 0.38 + (i % 2) * 20}" r="5" fill="#fff"/>`).join('')}` },
  desert: { name: 'the sunny desert', motion: '', art: (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="#ffe9b0"/><circle cx="${w * 0.3}" cy="${-h * 0.28}" r="26" fill="#ffd65a"/><path d="M${-w / 2} ${h * 0.25} Q${-w * 0.2} ${-h * 0.05} 0 ${h * 0.2} T${w / 2} ${h * 0.15} V${h / 2} H${-w / 2}Z" fill="#f5c46a"/><g transform="translate(${-w * 0.3} ${-h * 0.02})"><rect x="-10" y="-40" width="20" height="70" rx="10" fill="#5fb877"/><path d="M-10 0 h-16 v-20 M10 -10 h16 v-20" fill="none" stroke="#5fb877" stroke-width="12" stroke-linecap="round"/></g>` },
};

const LEVELS = [
  { name: 'Three homes', homes: ['ocean', 'farm', 'nest'], animals: { fish: 'ocean', whale: 'ocean', cow: 'farm', pig: 'farm', bird: 'nest', owl: 'nest' } },
  { name: 'Five homes', homes: ['ocean', 'pond', 'forest', 'farm', 'nest'], animals: { octopus: 'ocean', frog: 'pond', duck: 'pond', bear: 'forest', squirrel: 'forest', sheep: 'farm', bird: 'nest', crab: 'ocean' } },
  { name: 'Hot and cold', homes: ['arctic', 'desert', 'ocean'], animals: { penguin: 'arctic', polarbear: 'arctic', camel: 'desert', snake: 'desert', dolphin: 'ocean', turtle: 'ocean' } },
  { name: 'Pond, forest and farm', homes: ['pond', 'forest', 'farm'], animals: { frog: 'pond', duck: 'pond', bear: 'forest', squirrel: 'forest', horse: 'farm', hen: 'farm' } },
  { name: 'Babies and parents', young: true, pairs: [['cow', 'calf', 'calf'], ['sheep', 'lamb', 'lamb'], ['hen', 'chick', 'chick'], ['cat', 'kitten', 'kitten'], ['dog', 'puppy', 'puppy'], ['lion', 'cub', 'cub'], ['frog', 'tadpole', 'tadpole'], ['duck', 'duckling', 'duckling']], grade: '1' },
];
const HIT = '<circle r="68" fill="#fff" fill-opacity="0.001"/>';
const draw = (k) => animal(k) || `<g transform="scale(.9)">${''}</g>`;

export default {
  levels: LEVELS,
  levelArt: (lv) => lv.young ? `<g transform="translate(-24 4) scale(.55)">${animal('hen')}</g><g transform="translate(34 24) scale(.45)">${animal('chick')}</g>`
    : `<g transform="scale(.42)">${HOMES[lv.homes[0]].art(180, 180)}</g><g transform="translate(16 -10) scale(.45)">${animal(Object.keys(lv.animals)[0])}</g>`,

  async play(g, lv) {
    g.setEnv('meadow');
    const ollie = g.addActor('ollie', { x: 330, y: 930, s: 0.38 });
    let homes = [], critters = [];
    if (lv.young) {
      const pairs = g.shuffle(lv.pairs).slice(0, 4);
      homes = pairs.map(([parent], i) => {
        const sp = g.sprite(`<rect x="-150" y="-110" width="300" height="220" rx="26" fill="#fff6c2" stroke="${INK}" stroke-width="5"/><g transform="translate(-50 10) scale(1.05)">${animal(parent)}</g>`,
          { x: i % 2 ? 765 : 435, y: 510 + Math.floor(i / 2) * 240, s: 1, layer: 'back', r: 150 });
        sp.home = parent; sp.held = 0; sp.slots = [[60, 20]]; sp.motion = 'an-bob'; sp.label = ANIMAL_NAMES[parent]; return sp;
      });
      critters = g.shuffle(pairs).map(([parent, baby], i) => { const sp = g.sprite(`${HIT}<g transform="scale(1.1)">${animal(baby)}</g>`, { x: 360 + i * 160, y: 230, s: 1, r: 70, pop: true }).anim('bob'); sp.home = parent; sp.kind = baby; return sp; });
      g.rounds(critters.length);
      await g.instruct('ollie', 'These babies are looking for their mommies and daddies! Help each baby find its grown-up.', { ar: 'ساعدي كل صغير في العثور على والديه' });
    } else {
      const n = lv.homes.length;
      const W = n === 3 ? 215 : 210, H = n === 3 ? 330 : 230;
      const pos = n === 3 ? [[375, 620], [600, 620], [825, 620]] : [[375, 520], [600, 520], [825, 520], [487, 770], [713, 770]];
      homes = lv.homes.map((h, i) => {
        const sp = g.sprite(`${HOMES[h].art(W, H)}<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="26" fill="none" stroke="${INK}" stroke-width="5"/>`, { x: pos[i][0], y: pos[i][1], layer: 'back', r: 125 });
        sp.home = h; sp.held = 0; sp.motion = HOMES[h].motion; sp.label = HOMES[h].name;
        sp.slots = [[-W * 0.22, H * 0.08], [W * 0.22, H * 0.18], [0, -H * 0.18]]; return sp;
      });
      const list = g.shuffle(Object.entries(lv.animals));
      const cols = 4, y0 = n === 3 ? 210 : 170;
      critters = list.map(([kind, home], i) => {
        const sp = g.sprite(HIT + (kind === 'snake' ? g.art('snake') : animal(kind)), { x: 360 + (i % cols) * 160, y: y0 + Math.floor(i / cols) * 150, s: 0.82, r: 70, pop: true }).anim('bob');
        sp.kind = kind; sp.home = home; return sp;
      });
      g.rounds(critters.length);
      await g.instruct('ollie', 'Every animal needs a home! Move each animal to the place where it lives. Drag it, or tap it and then tap its home.', { ar: 'ضعي كل حيوان في المكان الذي يعيش فيه' });
    }
    const skill = lv.young ? 'sci.1.young' : 'sci.k.habitats';
    const trackers = new Map();
    let left = critters.slice();
    g.__auto = () => { const c = left[0]; return c ? { drag: [c, homes.find((h) => h.home === c.home)] } : null; };
    while (left.length) {
      const { item, target } = await g.dragTo(left, homes);
      const tr = trackers.get(item) || trackers.set(item, g.attempt(skill)).get(item);
      if (target.home === item.home) {
        item.locked = true; item.g.style.pointerEvents = 'none'; left = left.filter((x) => x !== item); item.anim('');
        const [sx, sy] = target.slots[target.held++ % target.slots.length];
        g.sfx(target.home === 'ocean' ? 'splash' : target.home === 'nest' ? 'tweet' : target.home === 'pond' ? 'ribbit' : 'correct'); g.fx('sparkle', target.x + sx, target.y + sy);
        // arrive in character: birds fly in an arc, others hop
        const x0 = item.x, y0 = item.y, x1 = target.x + sx, y1 = target.y + sy;
        await g.tween(0.7, (t) => item.set({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * (target.home === 'nest' ? 120 : 50), s: 0.82 - t * 0.2 }));
        item.anim(target.motion || 'an-bob'); item.front('mid');
        tr.done(`${item.kind} → ${target.home}`); g.roundDone(); ollie.act('cheer', 0.8).catch(() => {});
        await g.say('ollie', lv.young ? `The ${ANIMAL_NAMES[item.kind]} found its ${ANIMAL_NAMES[item.home]}! A baby ${ANIMAL_NAMES[item.home]} is called a ${ANIMAL_NAMES[item.kind]}.` : `Yes! The ${ANIMAL_NAMES[item.kind] || item.kind} lives in ${target.label}.`);
      } else {
        tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy }, 0.4).catch(() => {});
        if (tr.misses === 1) await g.say('ollie', lv.young ? `Hmm, does a ${ANIMAL_NAMES[item.kind]} look like that? Try again!` : `Hmm, can a ${ANIMAL_NAMES[item.kind] || item.kind} live in ${target.label}? Think about where it can swim, fly or walk!`, { expr: 'thinking' });
        else { tr.assist(); const right = homes.find((h) => h.home === item.home); right.glow(true); await g.say('ollie', 'This glowing home!'); setTimeout(() => right.glow(false), 2500); }
      }
    }
    await g.celebrate('ollie', lv.young ? 'Every baby is with its family! Hoo hoo!' : 'Every animal is home safe! Thank you, {name}!');
  },
};
