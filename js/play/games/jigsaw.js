// Magic Jigsaw (story links: Twinkle's Moon Journey, The Moon Lullaby, The Princess Castle, Mimi's Ocean).
// A living, animated picture is cut into 4, 6 or 9 pieces (each piece is the whole moving scene
// seen through a little window, so the pieces keep moving while you solve). Drag a piece to its
// place, or tap a piece and then tap a square. When the picture is whole it comes fully alive.
import { INK } from '../../art/characters.js';
import { css } from '../kit.js';

css('jigsaw', `
.jg-tw { animation: jgTw 1.6s ease-in-out infinite alternate; }
@keyframes jgTw { to { opacity: .2; } }
.jg-flame { transform-box: fill-box; transform-origin: 50% 0%; animation: jgFlame .18s linear infinite alternate; }
@keyframes jgFlame { to { transform: scaleY(.6); } }
.jg-bob { animation: jgBob 2.4s ease-in-out infinite alternate; }
@keyframes jgBob { to { transform: translateY(-12px); } }
.jg-swimR { animation: jgSwimR 6s ease-in-out infinite alternate; }
@keyframes jgSwimR { from { transform: translateX(-60px); } to { transform: translateX(60px); } }
.jg-swimL { animation: jgSwimL 7s ease-in-out infinite alternate; }
@keyframes jgSwimL { from { transform: translateX(50px); } to { transform: translateX(-50px); } }
.jg-up { animation: jgUp 3s linear infinite; }
@keyframes jgUp { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-200px); opacity: 0; } }
.jg-cloud { animation: jgCloud 9s ease-in-out infinite alternate; }
@keyframes jgCloud { to { transform: translateX(70px); } }
.jg-fly { animation: jgFly 4s ease-in-out infinite alternate; }
@keyframes jgFly { 33% { transform: translate(30px, -20px); } 66% { transform: translate(-20px, -40px); } to { transform: translate(10px, 10px); } }
.jg-flag { transform-box: fill-box; transform-origin: 0% 50%; animation: jgFlag .6s ease-in-out infinite alternate; }
@keyframes jgFlag { to { transform: scaleX(.75) skewY(8deg); } }
.jg-zz { animation: jgUp 2.6s linear infinite; }
.jg-done .jg-rocket { animation: jgLaunch 3s ease-in-out forwards; }
@keyframes jgLaunch { to { transform: translate(150px, -110px) rotate(40deg) scale(.6); } }
.jg-done .jg-fly { animation-duration: 1.2s; }
.jg-done .jg-swimR, .jg-done .jg-swimL { animation-duration: 1.6s; }
.jg-done .jg-flag { animation-duration: .25s; }
.jg-done .jg-rainbow { opacity: 1; }
.jg-rainbow { opacity: .25; transition: opacity 1.2s; }
`);

const PW = 480, PH = 360; // scene size, centered on 0,0
const B = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
const starPts = (r) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`; }).join(' ');
const SCENES = {
  space: () => `<rect x="-240" y="-180" width="480" height="360" fill="#241a4f"/><circle cx="-60" cy="60" r="260" fill="#3a2a78" opacity=".5"/>
    ${[[-200, -140], [-120, -60], [-30, -150], [60, -100], [200, 20], [-190, 60], [120, 140], [-60, 150], [210, -150]].map(([x, y], i) => `<polygon class="jg-tw" style="animation-delay:-${i * 0.4}s" points="${starPts(9)}" transform="translate(${x} ${y})" fill="#ffe27a"/>`).join('')}
    <g ${B}><circle cx="150" cy="-90" r="62" fill="#fff3c4"/><circle cx="130" cy="-104" r="12" fill="#f0e0a0"/><circle cx="170" cy="-70" r="9" fill="#f0e0a0"/><circle cx="135" cy="-80" r="4" fill="${INK}" stroke="none"/><circle cx="160" cy="-82" r="4" fill="${INK}" stroke="none"/><path d="M138 -66 q10 8 20 0" fill="none"/></g>
    <g class="jg-bob" ${B}><circle cx="-150" cy="110" r="44" fill="#ff8fb8"/><ellipse cx="-150" cy="110" rx="78" ry="14" fill="none" stroke="#ffd65a" stroke-width="8"/></g>
    <g class="jg-rocket"><g class="jg-bob" transform="translate(-20 40)" ${B}><path d="M0 -70 Q30 -40 26 20 H-26 Q-30 -40 0 -70Z" fill="#fff"/><circle cy="-20" r="12" fill="#8cc8ff"/><path d="M-26 0 L-46 30 L-26 22Z M26 0 L46 30 L26 22Z" fill="#ff5a6e"/><g class="jg-flame"><path d="M-14 22 Q0 70 14 22Z" fill="#ffb03d"/></g></g></g>`,
  meadow: () => `<rect x="-240" y="-180" width="480" height="360" fill="#2b2f6e"/>
    ${[[-200, -150], [-90, -120], [20, -160], [100, -130], [-150, -70], [60, -60]].map(([x, y], i) => `<circle class="jg-tw" style="animation-delay:-${i * 0.5}s" cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('')}
    <g ${B}><circle cx="160" cy="-110" r="46" fill="#fff3c4"/><circle cx="182" cy="-124" r="40" fill="#2b2f6e" stroke="none"/></g>
    <path d="M-240 60 Q-120 0 0 50 Q120 0 240 40 V180 H-240Z" fill="#3f8a6a" ${B}/><path d="M-240 120 Q-80 80 80 120 Q180 100 240 120 V180 H-240Z" fill="#4fae6a"/>
    <g ${B} transform="translate(-30 100)"><ellipse rx="56" ry="34" fill="#f4f0ff"/><ellipse cx="44" cy="-14" rx="26" ry="22" fill="#f4f0ff"/><ellipse cx="40" cy="-46" rx="8" ry="24" fill="#f4f0ff"/><ellipse cx="56" cy="-44" rx="8" ry="22" fill="#f4f0ff"/><path d="M40 -16 q4 4 8 0 M54 -16 q4 4 8 0" fill="none"/></g>
    <text class="jg-zz" x="40" y="40" font-size="30" font-weight="800" fill="#fff" font-family="Baloo 2">z</text><text class="jg-zz" style="animation-delay:-1.3s" x="60" y="20" font-size="22" font-weight="800" fill="#fff" font-family="Baloo 2">z</text>
    ${[[-180, 20], [-100, -10], [110, 30], [190, 80], [-200, 110]].map(([x, y], i) => `<g class="jg-fly" style="animation-delay:-${i * 0.9}s"><circle cx="${x}" cy="${y}" r="9" fill="#fff36b" opacity=".35"/><circle class="jg-tw" style="animation-delay:-${i * 0.3}s" cx="${x}" cy="${y}" r="5" fill="#fff36b"/></g>`).join('')}`,
  castle: () => `<rect x="-240" y="-180" width="480" height="360" fill="#9fd8ff"/>
    <g class="jg-rainbow" fill="none" stroke-width="14">${['#ff5a6e', '#ffb03d', '#ffd65a', '#6fd38a', '#5ab0ff', '#b58cf0'].map((c, i) => `<path d="M-240 120 A${240 - i * 14} ${200 - i * 14} 0 0 1 240 120" stroke="${c}"/>`).join('')}</g>
    <g ${B}><circle cx="-180" cy="-130" r="34" fill="#ffd65a"/></g>
    <g class="jg-cloud" ${B}><path d="M-120 -120 q-30 0 -26 -20 q0 -26 30 -22 q10 -24 40 -14 q30 -6 30 24 q20 10 0 32Z" fill="#fff"/></g>
    <path d="M-240 120 Q0 80 240 120 V180 H-240Z" fill="#6fd38a" ${B}/>
    <g ${B}><rect x="-80" y="-20" width="160" height="140" fill="#e8d6ff"/><rect x="-130" y="-70" width="60" height="190" fill="#d8c4ff"/><rect x="70" y="-70" width="60" height="190" fill="#d8c4ff"/>
    <path d="M-140 -70 L-100 -130 L-60 -70Z M60 -70 L100 -130 L140 -70Z" fill="#ff8fb8"/><path d="M-90 -20 L0 -90 L90 -20Z" fill="#ff8fb8"/>
    <path d="M-30 120 V60 Q0 30 30 60 V120Z" fill="#b58cf0"/><circle cx="-100" cy="-20" r="12" fill="#fff6c2"/><circle cx="100" cy="-20" r="12" fill="#fff6c2"/>
    <path d="M-100 -130 V-160 M100 -130 V-160 M0 -90 V-124" fill="none"/></g>
    <g class="jg-flag"><path d="M-100 -160 l34 8 l-34 8Z" fill="#ffd65a" ${B}/></g><g class="jg-flag"><path d="M100 -160 l34 8 l-34 8Z" fill="#5ab0ff" ${B}/></g><g class="jg-flag"><path d="M0 -124 l30 8 l-30 8Z" fill="#ff5a6e" ${B}/></g>`,
  ocean: () => `<rect x="-240" y="-180" width="480" height="360" fill="#3aa6d8"/><rect x="-240" y="-180" width="480" height="120" fill="#6cc9ea"/>
    <path d="M-240 130 Q-120 100 0 130 Q120 100 240 130 V180 H-240Z" fill="#ffe3a3" ${B}/>
    ${[-190, -120, 150, 200].map((x, i) => `<path d="M${x} 140 q-16 -40 0 -70 q16 -30 0 -60" fill="none" stroke="#3fbf8a" stroke-width="12" stroke-linecap="round" class="jg-bob" style="animation-delay:-${i * 0.6}s"/>`).join('')}
    <g class="jg-swimR" ${B}><g transform="translate(-60 -40)"><ellipse rx="40" ry="24" fill="#ffb03d"/><path d="M-36 0 L-66 -22 L-66 22Z" fill="#ffb03d"/><circle cx="20" cy="-6" r="5" fill="${INK}" stroke="none"/></g></g>
    <g class="jg-swimL" ${B}><g transform="translate(80 40) scale(-1 1)"><ellipse rx="32" ry="20" fill="#ff8fb8"/><path d="M-30 0 L-54 -18 L-54 18Z" fill="#ff8fb8"/><circle cx="16" cy="-5" r="4" fill="${INK}" stroke="none"/></g></g>
    <g ${B}><polygon points="${starPts(26)}" transform="translate(40 140)" fill="#ff8a3d"/><path d="M-60 150 q20 -40 40 0Z" fill="#ff9fc4"/></g>
    ${[[-100, 90], [20, 60], [120, 100]].map(([x, y], i) => `<circle class="jg-up" style="animation-delay:-${i}s" cx="${x}" cy="${y}" r="8" fill="none" stroke="#fff" stroke-width="3"/>`).join('')}`,
};
const ROWW = ['top', 'middle', 'bottom'], COLW = ['left', 'middle', 'right'];
const posName = (r, c, rows, cols) => {
  const rn = rows === 2 ? ['top', 'bottom'][r] : ROWW[r], cn = cols === 2 ? ['left', 'right'][c] : COLW[c];
  if (rn === 'middle' && cn === 'middle') return 'the very middle';
  return rn === 'middle' ? `the middle ${cn}` : cn === 'middle' ? `the ${rn} middle` : `the ${rn} ${cn} corner`;
};

export default {
  levels: [
    { name: 'Moon journey', scene: 'space', rows: 2, cols: 2, guide: true },
    { name: 'Moon lullaby', scene: 'meadow', rows: 2, cols: 3, guide: true },
    { name: 'The castle', scene: 'castle', rows: 2, cols: 3, guide: false },
    { name: 'Under the sea', scene: 'ocean', rows: 3, cols: 3, guide: true },
    { name: 'Rocket to the moon', scene: 'space', rows: 3, cols: 3, guide: false },
  ],
  levelArt: (lv) => `<g transform="scale(.22)">${SCENES[lv.scene]()}${Array.from({ length: lv.cols - 1 }, (_, i) => `<path d="M${-240 + (480 / lv.cols) * (i + 1)} -180 V180" stroke="#fff" stroke-width="8"/>`).join('')}${Array.from({ length: lv.rows - 1 }, (_, i) => `<path d="M-240 ${-180 + (360 / lv.rows) * (i + 1)} H240" stroke="#fff" stroke-width="8"/>`).join('')}</g>`,

  async play(g, lv, index) {
    g.setEnv(lv.scene === 'ocean' ? 'ocean' : lv.scene === 'castle' ? 'castle' : lv.scene === 'meadow' ? 'meadow' : 'space', lv.scene === 'meadow' ? { night: true } : {});
    const tw = g.addActor('twinkle', { x: 300, y: 900, s: 0.3 });
    const { rows, cols } = lv, pw = PW / cols, ph = PH / rows, BX = 600, BY = 300;
    const scene = SCENES[lv.scene]();
    // board frame + optional faint guide
    g.sprite(`<rect x="-252" y="-192" width="504" height="384" rx="20" fill="#fff" stroke="${INK}" stroke-width="6"/>${lv.guide ? `<g opacity=".28">${scene}</g>` : ''}`, { x: BX, y: BY, layer: 'back' });
    const slots = [], pieces = [];
    const uid = 'jg' + index + '_' + Math.floor(Math.random() * 1e6);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, cx = -240 + pw * (c + 0.5), cy = -180 + ph * (r + 0.5);
      const s = g.sprite(`<rect x="${-pw / 2 + 3}" y="${-ph / 2 + 3}" width="${pw - 6}" height="${ph - 6}" rx="8" fill="#fff" fill-opacity="${lv.guide ? 0.05 : 0.6}" stroke="#c9b8f0" stroke-width="4" stroke-dasharray="10 8"/>`, { x: BX + cx, y: BY + cy, layer: 'back', r: Math.min(pw, ph) / 2 + 6 });
      Object.assign(s, { i, name: posName(r, c, rows, cols) }); slots.push(s);
      const p = g.sprite(`<defs><clipPath id="${uid}_${i}"><rect x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" rx="8"/></clipPath></defs><g clip-path="url(#${uid}_${i})"><g transform="translate(${-cx} ${-cy})">${scene}</g></g><rect x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" rx="8" fill="none" stroke="#fff" stroke-width="5"/>`, { x: BX + cx, y: BY + cy });
      p.i = i; p.hitNode = p.art.lastElementChild; pieces.push(p);
    }
    // show the whole picture for a moment, then scatter the pieces into the tray below
    await g.instruct('twinkle', 'Look at this magic picture! Watch, it will break into pieces. Can you put it back together?', { ar: 'ركبي الصورة من جديد' });
    await g.wait(0.6); g.sfx('whoosh');
    const n = pieces.length, perRow = n > 6 ? 5 : n > 4 ? 3 : 2, ps = n > 6 ? 0.72 : n > 4 ? 0.72 : 0.62;
    const order = g.shuffle(pieces.map((_, i) => i));
    await Promise.all(order.map((pi, k) => {
      const row = Math.floor(k / perRow), inRow = Math.min(perRow, n - row * perRow), col = k % perRow;
      const sx = (pw * ps + 14), x = 600 - ((inRow - 1) * sx) / 2 + col * sx, y = 590 + row * (ph * ps + 22);
      const p = pieces[pi]; p.hx = x; p.hy = y; return p.to({ x, y, s: ps, rot: g.rand(-8, 8) }, 0.7);
    }));
    g.rounds(n);
    await g.instruct('twinkle', 'Drag a piece to where it belongs, or tap a piece and then tap its place.', { ar: 'اسحبي القطعة إلى مكانها' });
    let left = pieces.slice(); const trs = new Map();
    g.__auto = () => { const p = left[0]; return p ? { drag: [p, slots[p.i]] } : null; };
    while (left.length) {
      const { item, target } = await g.dragTo(left, slots.filter((s) => !s.used));
      const tr = trs.get(item) || trs.set(item, g.attempt('math.g.position')).get(item);
      if (item.i === target.i) {
        item.locked = true; item.g.style.pointerEvents = 'none'; target.used = true; left = left.filter((x) => x !== item);
        await item.to({ x: target.x, y: target.y, s: 1, rot: 0 }, 0.3); item.front('mid'); g.sfx('snap'); g.fx('sparkle', target.x, target.y, 6);
        tr.done(target.name); g.roundDone(); slots.forEach((s) => s.glow(false));
        if (left.length && (n <= 4 || Math.random() < 0.5)) g.say('twinkle', g.pick(['Click! ', 'Yes! ', 'Perfect! ']) + `That goes in ${target.name}.`).catch(() => {});
        continue;
      }
      tr.miss(); g.nope(item); item.to({ x: item.hx, y: item.hy, s: ps }, 0.4).catch(() => {});
      if (tr.misses === 1) await g.say('twinkle', 'Hmm, not there. Look at the colors and shapes on the piece. Where do they match the picture?', { expr: 'thinking' });
      else { tr.assist(); slots[item.i].glow(true); await g.say('twinkle', `This piece goes in ${slots[item.i].name}. Look, it glows!`); }
    }
    // whole picture comes alive
    const whole = g.sprite(`<g class="jg-done">${scene}</g>`, { x: BX, y: BY, layer: 'mid' });
    pieces.forEach((p) => p.remove('none')); void whole;
    g.sfx('magic'); g.fx('stars', BX, BY);
    tw.act('cheer', 1.2).catch(() => {});
    await g.say('twinkle', { space: 'Whoosh! The rocket flies to the moon!', meadow: 'Sleep tight, little bunny. The fireflies dance!', castle: 'A rainbow over the castle!', ocean: 'The fish are dancing!' }[lv.scene], { expr: 'excited' });
    await g.celebrate('twinkle', 'You put the picture back together, {name}!');
  },
};
