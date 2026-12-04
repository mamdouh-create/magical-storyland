// Magical Treasure Hunt (guided place, host Ollie).
// Ollie's treasure map shows five places. Tap a place on the map to travel there. In each place
// Ollie reads clues of one kind (words, numbers, colors, shapes, positions, or listening for a
// sound) and the child opens hiding places (reusing the hidden-object scene engine) to find a
// coin and then a piece of the map. With all five pieces the X appears and the chest opens.
import { INK } from '../../art/characters.js';
import { css, NUMBER_WORDS } from '../kit.js';
import { hidingSpot, seek, openSpot } from '../games/hidden-objects.js';

css('treasure', `
.tr-path { animation: trDash 1.2s linear infinite; }
@keyframes trDash { to { stroke-dashoffset: -36; } }
.tr-done .tr-flag { opacity: 1; }
.tr-flag { opacity: 0; transition: opacity .4s; }
.tr-next .tr-pin { animation: trPin .9s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes trPin { to { transform: translateY(-14px); } }
.tr-lid { transform-box: fill-box; transform-origin: 0% 100%; transition: transform .8s cubic-bezier(.3,1.4,.5,1); }
.tr-open .tr-lid { transform: rotate(-38deg) translate(-6px, -18px); }
.tr-glowin { opacity: 0; transition: opacity .8s .3s; }
.tr-open .tr-glowin { opacity: 1; }
`);

const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const SHAPES = { circle: 'circle', square: 'square', triangle: 'triangle', star: 'star', heart: 'heart' };
// each location: map position, environment, and two clue challenges (the 2nd hides the map piece)
const PLACES = [
  { id: 'forest', name: 'the Whispering Woods', env: 'forest', mx: 400, my: 640, icon: 'tree', type: 'words',
    spots: [{ id: 'basket', type: 'box', x: 400, y: 640, color: 'brown', label: 'basket' }, { id: 'log', type: 'chest', x: 640, y: 680, color: '#b07a52', label: 'log' }, { id: 'bush', type: 'bush', x: 820, y: 430, color: 'green', label: 'bush' }, { id: 'door', type: 'door', x: 440, y: 330, s: 0.8, color: '#8a5a3b', label: 'tree door', shape: 'circle' }],
    clues: [['bush', 'Look behind the BUSH.', 'ابحثي خلف الشجيرة', 'ela.vocab.k'], ['door', 'The map piece is behind the little door in the tree trunk.', 'خلف الباب الصغير في الشجرة', 'ela.vocab.k']] },
  { id: 'meadow', name: 'Flower Meadow', env: 'meadow', mx: 560, my: 420, icon: 'flower', type: 'numbers',
    spots: [1, 2, 3, 4, 5].map((n, i) => ({ id: 'b' + n, type: 'bush', x: [380, 600, 820, 480, 720][i], y: [420, 380, 420, 680, 680][i], s: 0.85, color: 'green', flowers: n })),
    order: true, clues: [['b3', 'Look behind the bush with THREE flowers.', 'الشجيرة التي عليها ثلاث زهرات', 'math.cc.count-10'], ['b5', 'The map piece is behind the bush with FIVE flowers.', 'الشجيرة التي عليها خمس زهرات', 'math.cc.count-10']] },
  { id: 'beach', name: 'Sunny Beach', env: 'beach', mx: 820, my: 560, icon: 'shell', type: 'colors',
    spots: ['red', 'blue', 'green', 'yellow', 'purple'].map((c, i) => ({ id: c, type: 'pot', x: [380, 600, 820, 490, 710][i], y: [450, 420, 450, 700, 700][i], s: 0.85, color: c })),
    clues: [['green', 'Look under the GREEN bucket.', 'تحت الدلو الأخضر', 'ela.vocab.k'], ['purple', 'The map piece is under the PURPLE bucket.', 'تحت الدلو البنفسجي', 'ela.vocab.k']] },
  { id: 'castle', name: 'the Castle', env: 'castle', mx: 760, my: 260, icon: 'castle', type: 'shapes',
    spots: ['circle', 'square', 'triangle', 'star'].map((sh, i) => ({ id: sh, type: 'door', x: [380, 540, 700, 860][i], y: 420, s: 0.8, color: ['#ff8fb8', '#8cc8ff', '#ffd65a', '#b58cf0'][i], shape: sh })),
    clues: [['triangle', 'Open the door with the TRIANGLE window.', 'الباب ذو النافذة المثلثة', 'math.g.shapes2d'], ['circle', 'The map piece is behind the door with the CIRCLE window.', 'الباب ذو النافذة الدائرية', 'math.g.shapes2d']] },
  { id: 'home', name: "Ollie's Treehouse", env: 'home', mx: 400, my: 300, icon: 'house', type: 'positions',
    spots: [{ id: 'top', type: 'box', x: 600, y: 300, color: 'red', shape: 'star' }, { id: 'bed', type: 'bed', x: 420, y: 700, color: 'blue' }, { id: 'rug', type: 'rug', x: 780, y: 720, color: 'purple' }, { id: 'cur', type: 'curtain', x: 830, y: 330, s: 0.85, color: 'yellow' }, { id: 'drw', type: 'drawer', x: 400, y: 380, color: 'green' }],
    shelf: true, clues: [['rug', 'Look UNDER the rug.', 'تحت السجادة', 'math.g.position'], ['top', 'The last map piece is in the box ON TOP of the shelf.', 'في الصندوق فوق الرف', 'math.g.position']] },
];
// listening clue (used in the woods): the hiding place that makes the sound
const iconArt = (k) => ({
  tree: `<g ${S}><path d="M-8 30 V0 H8 V30Z" fill="#b07a52"/><circle cy="-14" r="30" fill="#6fd38a"/></g>`,
  flower: `<g ${S}><path d="M0 30 V0" stroke="#4fae6a" stroke-width="6"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${Math.cos(a * Math.PI / 180) * 14}" cy="${-14 + Math.sin(a * Math.PI / 180) * 14}" r="11" fill="#ff9fc4"/>`).join('')}<circle cy="-14" r="8" fill="#ffd65a"/></g>`,
  shell: `<g ${S}><path d="M-30 20 Q-30 -26 0 -30 Q30 -26 30 20Z" fill="#ffb7c9"/><path d="M0 20 V-28 M-16 20 L-12 -24 M16 20 L12 -24" fill="none"/></g>`,
  castle: `<g ${S}><rect x="-26" y="-10" width="52" height="40" fill="#c9a7f5"/><path d="M-32 -10 L0 -40 L32 -10Z" fill="#ff8fb8"/></g>`,
  house: `<g ${S}><rect x="-26" y="-6" width="52" height="36" fill="#e3b072"/><path d="M-34 -6 L0 -36 L34 -6Z" fill="#ff8a3d"/><rect x="-8" y="10" width="16" height="20" fill="#7a4f2b"/></g>`,
}[k]);
const pieceShape = (i) => { // five pieces of the map that together make the parchment
  const xs = [-150, -90, -30, 30, 90]; return `<rect x="${xs[i]}" y="-80" width="60" height="160" rx="6" fill="#fff3c4" stroke="${INK}" stroke-width="4"/>`;
};

export default {
  levels: [{ name: 'Treasure hunt' }],
  levelArt: () => `<g transform="scale(.5)"><rect x="-90" y="-60" width="180" height="120" rx="12" fill="#fff3c4" stroke="${INK}" stroke-width="6"/><path d="M-60 30 Q-10 -40 50 10" fill="none" stroke="#b07a52" stroke-width="6" stroke-dasharray="10 8"/><path d="M40 0 l20 20 M60 0 l-20 20" stroke="#ff5a6e" stroke-width="8"/></g>`,

  async play(g) {
    const done = new Set();
    let first = true;
    g.rounds(PLACES.length + 1);
    while (done.size < PLACES.length) {
      const place = await showMap(g, done, first); first = false;
      await visit(g, place, done.size);
      done.add(place.id); g.roundDone();
      if (done.size === 3) { g.__auto = () => ({ menu: 'more' }); await g.offerBreak('ollie', 'We found three map pieces! Do you want to keep hunting, or stop for now?'); }
    }
    await finale(g);
  },
};

async function showMap(g, done, first) {
  g.setEnv('forest');
  for (const a of [...g.actors.values()]) a.remove();
  const ollie = g.addActor('ollie', { x: 330, y: 900, s: 0.38 });
  const layer = [];
  layer.push(g.sprite(`<rect x="-330" y="-300" width="660" height="600" rx="30" fill="#fff3c4" stroke="${INK}" stroke-width="7"/><path d="M-330 -300 q40 30 0 60 q-30 30 0 60" fill="none" stroke="#e3c98a" stroke-width="6"/>
    <path d="M-260 180 Q-200 -100 -40 -40 Q100 20 220 -80 Q260 -140 160 -220" fill="none" stroke="#7fd3e6" stroke-width="22" opacity=".6"/>
    <g opacity=".35" fill="#6fd38a">${[[-230, -200], [-120, 220], [240, 200], [20, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30"/>`).join('')}</g>`, { x: 600, y: 460, layer: 'back' }));
  // dashed path linking the places in order
  const pts = PLACES.map((p) => `${p.mx} ${p.my}`);
  layer.push(g.sprite(`<path class="tr-path" d="M${pts.join(' L')}" fill="none" stroke="#b07a52" stroke-width="7" stroke-dasharray="18 18" transform="translate(-600 -460)"/>`, { x: 600, y: 460, layer: 'back' }));
  const next = PLACES.find((p) => !done.has(p.id));
  const pins = PLACES.map((p) => {
    const isDone = done.has(p.id);
    const sp = g.sprite(`<circle r="62" fill="#fff" fill-opacity=".001"/><g class="tr-pin"><circle r="50" fill="${isDone ? '#d6f5df' : '#fff'}" stroke="${INK}" stroke-width="5"/><g transform="scale(1.1)">${iconArt(p.icon)}</g></g><g class="tr-flag"><circle cx="38" cy="-38" r="18" fill="#6fd38a" stroke="${INK}" stroke-width="4"/><path d="M30 -38 l6 6 l12 -12" fill="none" stroke="#fff" stroke-width="5"/></g>`,
      { x: p.mx, y: p.my, cls: (isDone ? 'tr-done' : '') + (p === next ? ' tr-next' : ''), r: 70, pop: true });
    sp.place = p; layer.push(sp); return sp;
  });
  // collected map pieces in the corner
  if (done.size) layer.push(g.sprite(`<g transform="scale(.6)">${PLACES.map((p, i) => done.has(p.id) ? pieceShape(i) : '').join('')}</g>`, { x: 800, y: 820, layer: 'ui' }));
  if (first) await g.instruct('ollie', 'Hoo hoo! I found an old treasure map, but it is torn into five pieces. The pieces are hidden in five places. Tap a place on the map to go there!', { ar: 'اضغطي على مكان في الخريطة للذهاب إليه' });
  else await g.instruct('ollie', `Where to next? I think ${next.name} is next on the path. Tap a place on the map.`, { ar: 'إلى أين الآن؟' });
  g.__auto = () => ({ tap: pins.find((s) => s.place === next) });
  let pin;
  for (;;) {
    pin = await g.tap(pins);
    if (!done.has(pin.place.id)) break;
    await g.say('ollie', `We already found the piece in ${pin.place.name}. Let us try a new place!`);
  }
  g.sfx('whoosh'); await g.word(pin.place.name, 'ollie');
  layer.forEach((s) => s.remove('none'));
  return pin.place;
}

async function visit(g, place, k) {
  g.setEnv(place.env);
  const shelf = place.shelf ? g.sprite(`<g ${S}><rect x="-140" y="-8" width="280" height="18" rx="6" fill="#b07a52"/></g>`, { x: 600, y: 390, layer: 'back' }) : null;
  for (const a of [...g.actors.values()]) a.remove();
  const ollie = g.addActor('ollie', { x: 320, y: 900, s: 0.36 });
  const [c1, c2] = place.clues;
  const spots = place.spots.map((s) => { const sp = hidingSpot(g, { ...s, hides: s.id === c1[0] || (place.type === 'words' && s.id === 'log') ? 'coin' : s.id === c2[0] ? 'piece' : null, thingScale: 0.9 }); sp.id = s.id; return sp; });
  await g.instruct('ollie', `Welcome to ${place.name}! ${{ words: 'Listen for the name of the hiding place.', numbers: 'Count the flowers on each bush.', colors: 'Look at the colors of the buckets.', shapes: 'Look at the shapes of the windows.', positions: 'Listen for words like under, on top, behind.' }[place.type]}`, { ar: 'استمعي إلى الدليل' });
  // a listening warm-up in the woods: which hiding place hoots?
  if (place.type === 'words') {
    const owlSpot = spots.find((s) => s.id === 'log');
    await g.instruct('ollie', 'First, listen! Someone is hooting. Tap each hiding place to hear it, and open the one that says hoo hoo.', { ar: 'أين صوت البومة؟' });
    const tr = g.attempt('ela.listen.details');
    g.__auto = () => ({ tap: owlSpot });
    for (;;) {
      const sp = await g.tap(spots.filter((s) => !s.open));
      if (sp === owlSpot) { g.sfx('hoot'); openSpot(g, sp); tr.done('owl sound'); await g.say('ollie', 'Hoo hoo! It was my cousin in the log. And look, a shiny coin!', { expr: 'excited' }); break; }
      tr.miss(); g.sfx(sp.id === 'bush' ? 'whoosh' : 'tap');
      await g.say('ollie', tr.misses === 1 ? 'No hooting there. Listen again: hoo hoo!' : 'The hoot comes from the glowing log!', { expr: 'thinking' });
      if (tr.misses > 1) { tr.assist(); owlSpot.glow(true); }
      g.sfx('hoot');
    }
    owlSpot.glow(false); owlSpot.done = true;
  }
  for (const [id, clue, ar, skill] of [c1, c2]) {
    const want = spots.find((s) => s.id === id);
    if (want.done) continue;
    await g.instruct('ollie', clue, { ar });
    await seek(g, spots, { want, clue, ar, who: 'ollie', skill, detail: clue, nameOf: (x) => (x === 'coin' ? 'a coin' : x === 'piece' ? 'a map piece' : x) });
    if (want.hides === 'piece') { await g.say('ollie', `A piece of the map! That makes ${NUMBER_WORDS[k + 1]}.`, { expr: 'excited' }); }
    else await g.say('ollie', 'A shiny coin! Now the next clue.');
  }
  ollie.act('cheer', 1).catch(() => {});
  await g.wait(0.6);
  [...spots, shelf].forEach((sp) => sp && sp.remove('none'));
}

async function finale(g) {
  g.setEnv('forest');
  for (const a of [...g.actors.values()]) a.remove();
  g.addActor('ollie', { x: 330, y: 900, s: 0.4 });
  const map = g.sprite(`${PLACES.map((_, i) => pieceShape(i)).join('')}<path d="M-120 40 Q-40 -60 60 20" fill="none" stroke="#b07a52" stroke-width="6" stroke-dasharray="12 10"/><path d="M50 10 l26 26 M76 10 l-26 26" stroke="#ff5a6e" stroke-width="9"/>`, { x: 600, y: 300, s: 1.2, pop: true });
  await g.instruct('ollie', 'All five pieces! The map is whole again. Look, the X shows where the treasure is buried! Tap the X spot on the ground to dig.', { ar: 'اضغطي لتحفري وتجدي الكنز' });
  const spot = g.sprite(`<circle r="80" fill="#fff" fill-opacity=".001"/><ellipse rx="110" ry="34" fill="#8a5a3b" stroke="${INK}" stroke-width="5"/><path d="M-26 -14 l52 28 M26 -14 l-52 28" stroke="#ff5a6e" stroke-width="10" stroke-linecap="round"/>`, { x: 680, y: 700, r: 110, pop: true });
  g.__auto = () => ({ tap: spot });
  await g.tap([spot]); g.sfx('slide'); spot.remove('none'); map.to({ y: 220, s: 0.8 }, 0.5).catch(() => {});
  const chest = g.sprite(`<circle r="100" fill="#fff" fill-opacity=".001"/><g class="tr-glowin"><circle cy="-60" r="110" fill="#fff6a8" opacity=".6"/></g><g ${S}><rect x="-110" y="-60" width="220" height="110" rx="12" fill="#b07a52"/><rect x="-20" y="-50" width="40" height="34" rx="6" fill="#ffd65a"/></g>
    <g class="tr-glowin">${[[-50, -70, 'ff5a6e'], [0, -86, 'ffd65a'], [50, -70, '5ab0ff'], [-24, -60, '6fd38a'], [26, -62, 'b58cf0']].map(([x, y, c]) => `<path d="M${x} ${y - 18} L${x + 14} ${y} L${x} ${y + 18} L${x - 14} ${y}Z" fill="#${c}" stroke="${INK}" stroke-width="4"/>`).join('')}</g>
    <g class="tr-lid" ${S}><path d="M-116 -60 Q-116 -130 0 -130 Q116 -130 116 -60Z" fill="#c98a5a"/><path d="M-116 -70 H116" stroke="#ffd65a" stroke-width="10"/></g>`, { x: 680, y: 640, s: 0.9, pop: true });
  g.sfx('magic');
  await g.instruct('ollie', 'A treasure chest! Tap it to open it!', { ar: 'افتحي الصندوق' });
  g.__auto = () => ({ tap: chest });
  await g.tap([chest]); chest.g.classList.add('tr-open'); g.sfx('fanfare'); g.fx('confetti', 680, 520); g.fx('sparkle', 680, 560, 16);
  g.roundDone();
  await g.say('ollie', 'Sparkling gems! Red, yellow, blue, green and purple. We did it together!', { expr: 'excited' });
  await g.celebrate('ollie', 'You are a true treasure hunter, {name}!');
}
