// Letter Tracing + Number Tracing (story link: Lulu Finds the Letter A).
// Glyphs are stroke paths on a 100 x 140 grid. The child traces each stroke from the green
// start dot, either by dragging along it or by tapping the stepping dots in order (the tap
// alternative for children still developing fine motor control). Success depends on starting
// in the right place and following the direction, never on neat lines.
// After each glyph it comes alive: letters show a picture word, numbers count stars.
import { INK } from '../../art/characters.js';
import { NUMBER_WORDS } from '../kit.js';
import { svgNS } from '../../util.js';

// ---- glyph geometry ----
const arc = (cx, cy, rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const P = (s) => s.trim().split(/\s+/).map((p) => p.split(',').map(Number));
// angles: 0 = right, 90 = down, -90 = up (SVG coordinates)
const G = {
  A: [P('50,0 6,140'), P('50,0 94,140'), P('24,92 76,92')],
  B: [P('12,0 12,140'), [[12, 0], ...arc(48, 35, 36, 35, -90, 90, 12).slice(1), [12, 70]], [[12, 70], ...arc(50, 105, 40, 35, -90, 90, 12).slice(1), [12, 140]]],
  C: [arc(55, 70, 46, 68, -40, -320, 26)],
  D: [P('12,0 12,140'), [[12, 0], ...arc(25, 70, 70, 70, -90, 90, 20), [12, 140]]],
  E: [P('16,0 16,140'), P('16,0 88,0'), P('16,70 74,70'), P('16,140 88,140')],
  F: [P('16,0 16,140'), P('16,0 88,0'), P('16,70 74,70')],
  G: [[...arc(55, 70, 46, 68, -40, -350, 26), [100, 80]].map(([x, y]) => [Math.min(x, 96), y]), P('96,80 60,80')],
  H: [P('12,0 12,140'), P('88,0 88,140'), P('12,70 88,70')],
  I: [P('50,0 50,140'), P('20,0 80,0'), P('20,140 80,140')],
  J: [[[70, 0], [70, 100], ...arc(42, 100, 28, 38, 0, 170, 10).slice(1)], P('40,0 96,0')],
  K: [P('16,0 16,140'), P('86,0 16,80'), P('40,56 90,140')],
  L: [P('18,0 18,140 88,140')],
  M: [P('10,140 10,0 50,92 90,0 90,140')],
  N: [P('12,140 12,0 88,140 88,0')],
  O: [arc(50, 70, 44, 68, -90, -450, 30)],
  P: [P('14,0 14,140'), [[14, 0], ...arc(46, 37, 38, 37, -90, 90, 12).slice(1), [14, 74]]],
  Q: [arc(50, 66, 44, 64, -90, -450, 30), P('58,104 96,140')],
  R: [P('14,0 14,140'), [[14, 0], ...arc(46, 37, 38, 37, -90, 90, 12).slice(1), [14, 74]], P('44,74 90,140')],
  S: [P('88,22 72,4 44,2 20,12 12,34 26,58 52,70 76,82 90,106 80,130 54,140 26,136 10,118')],
  T: [P('10,0 90,0'), P('50,0 50,140')],
  U: [[[12, 0], [12, 92], ...arc(50, 92, 38, 48, 180, 0, 14).slice(1), [88, 0]]],
  V: [P('8,0 50,140 92,0')],
  W: [P('4,0 27,140 50,48 73,140 96,0')],
  X: [P('12,0 88,140'), P('88,0 12,140')],
  Y: [P('10,0 50,70'), P('90,0 50,70 50,140')],
  Z: [P('12,0 88,0 12,140 88,140')],
  a: [arc(50, 98, 38, 42, -20, -380, 24), P('88,56 88,140')],
  b: [P('14,0 14,140'), arc(52, 98, 38, 42, 180, 540, 22)],
  c: [arc(55, 98, 40, 42, -40, -320, 20)],
  d: [arc(50, 98, 38, 42, -20, -380, 24), P('88,0 88,140')],
  e: [[[14, 98], [88, 98], ...arc(52, 98, 38, 42, 0, -300, 20).slice(1)]],
  l: [P('50,0 50,140')],
  m: [P('12,56 12,140'), [[12, 88], ...arc(31, 82, 19, 24, 180, 360, 8).slice(1), [50, 140]], [[50, 88], ...arc(69, 82, 19, 24, 180, 360, 8).slice(1), [88, 140]]],
  o: [arc(50, 98, 40, 42, -90, -450, 24)],
  s: [P('84,66 70,57 46,56 26,62 22,78 36,92 64,102 80,114 76,132 54,140 30,138 14,128')],
  t: [[[50, 10], [50, 124], ...arc(64, 124, 14, 16, 180, 90, 6).slice(1), [86, 138]], P('24,56 78,56')],
  0: [arc(50, 70, 40, 68, -90, -450, 30)],
  1: [P('22,26 52,0 52,140')],
  2: [[...arc(50, 38, 38, 36, -170, 30, 14), [12, 140], [90, 140]]],
  3: [[...arc(48, 36, 36, 34, -160, 90, 14)], [...arc(48, 102, 40, 36, -90, 150, 14)]],
  4: [P('70,140 70,0 8,96 94,96')],
  5: [P('82,2 22,2 16,62'), [[16, 62], ...arc(50, 98, 40, 40, -120, 150, 16)]],
  6: [[[84, 8], [52, 4], ...arc(52, 98, 40, 40, -110, 250, 26).slice(2)]],
  7: [P('10,0 90,0 34,140')],
  8: [[...arc(50, 34, 30, 33, -10, -350, 16), ...arc(50, 102, 38, 36, -90, 270, 22)]],
  9: [arc(50, 42, 36, 40, 0, -360, 22), P('86,42 82,140')],
};
const glyph = (ch) => (ch === '10' ? [...G[1].map((s) => s.map(([x, y]) => [x * 0.8 - 40, y])), ...G[0].map((s) => s.map(([x, y]) => [x * 0.8 + 50, y]))] : G[ch]);
// dense samples every ~3 grid units
function sample(stroke) {
  const out = [stroke[0]];
  for (let i = 1; i < stroke.length; i++) {
    const [x0, y0] = stroke[i - 1], [x1, y1] = stroke[i]; const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / 3));
    for (let k = 1; k <= n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  return out;
}
const pathD = (pts) => pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');

const WORD = { A: ['apple', 'apple'], B: ['ball', 'ball'], C: ['cat', 'cat'], D: ['dog', 'dog'], E: ['egg', 'egg'], F: ['fish', 'fish'], G: ['goat', 'goat'], H: ['hat', 'hat'], I: ['insect', 'bug'],
  J: ['jam', 'jam'], K: ['kite', 'kite'], L: ['leaf', 'leaf'], M: ['moon', 'moon'], N: ['nest', 'nest'], O: ['orange', 'shape'], P: ['pig', 'pig'], Q: ['queen', 'queen'], R: ['ring', 'ring'],
  S: ['sun', 'sun'], T: ['tree', 'tree2'], U: ['umbrella', 'umbrella'], V: ['van', 'van'], W: ['web', 'web'], X: ['box', 'box'], Y: ['yellow star', 'star'], Z: ['zig-zag', 'snake'] };

function makeDef(kind) {
  const letters = kind === 'letters';
  return {
    levels: letters ? [
      { name: 'Straight lines', set: ['L', 'T', 'I', 'H', 'E', 'F'] },
      { name: 'Slanted lines', set: ['A', 'V', 'W', 'X', 'K', 'M', 'N', 'Z', 'Y'] },
      { name: 'Round letters', set: ['C', 'O', 'G', 'Q', 'S', 'U', 'J'] },
      { name: 'Bumpy letters', set: ['B', 'D', 'P', 'R'] },
      { name: 'Little round letters', set: ['c', 'o', 'a', 'd', 'e'] },
      { name: 'Little tall letters', set: ['l', 't', 'b', 'm', 's'] },
    ] : [
      { name: 'Numbers 1, 2, 3', set: ['1', '2', '3'] },
      { name: 'Numbers 4, 5, 6', set: ['4', '5', '6'] },
      { name: 'Numbers 7, 8, 9', set: ['7', '8', '9'] },
      { name: '0 and 10', set: ['0', '10', '5'] },
      { name: 'Mixed numbers', set: ['2', '3', '5', '6', '8', '9'] },
    ],
    levelArt: (lv) => `<text y="26" text-anchor="middle" font-size="${lv.set[0].length > 1 ? 60 : 76}" font-weight="800" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="7 6" font-family="Baloo 2, Nunito, system-ui">${lv.set.slice(0, 2).join(' ')}</text>`,
    async play(g, lv) {
      const host = letters ? 'lulu' : 'bunny';
      g.setEnv('meadow');
      g.sprite(`<rect x="-250" y="-330" width="500" height="660" rx="40" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="-230" y="-310" width="460" height="620" rx="30" fill="none" stroke="#ffd1e3" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/>`, { x: 600, y: 470, layer: 'back' });
      const who = g.addActor(host, { x: 330, y: 920, s: 0.45 });
      const picks = g.shuffle(lv.set).slice(0, letters ? 4 : 3);
      g.rounds(picks.length);
      await g.instruct(host, `Let us write! Start at the green dot and follow the arrow with your finger. You can also tap the dots one by one.`, { ar: 'ابدئي من النقطة الخضراء واتبعي السهم' });
      for (const ch of picks) {
        await traceOne(g, ch, host, letters);
        // the glyph comes alive
        if (letters) {
          const w = WORD[ch.toUpperCase()];
          const pic = g.prop(w[1], w[1] === 'shape' ? { kind: 'circle', color: 'orange' } : {}, { x: 790, y: 470, s: 1.2, pop: true, layer: 'front' });
          who.pose('cheer');
          await g.say(host, `${ch === ch.toUpperCase() ? 'Big' : 'Little'} ${ch}! ${ch.toUpperCase()} is for ${w[0]}!`, { expr: 'excited' });
          who.pose('idle'); pic.remove();
        } else {
          const n = +ch; const stars = [];
          for (let i = 0; i < n; i++) {
            const s = g.prop('star', {}, { x: 330 + (i % 5) * 135, y: 200 + Math.floor(i / 5) * 130, s: 0.7, pop: true, layer: 'front' });
            stars.push(s); g.sfx('tap'); await g.word(NUMBER_WORDS[i + 1], host);
          }
          await g.say(host, n === 0 ? 'Zero! Zero means none at all.' : `${NUMBER_WORDS[n]} stars! You wrote ${n}!`, { expr: 'excited' });
          stars.forEach((s) => s.remove());
        }
        g.clearLayer('mid', 'front');
        g.roundDone();
      }
      await g.celebrate(host, letters ? 'You are a super letter writer, {name}!' : 'You are a super number writer, {name}!');
    },
  };
}

async function traceOne(g, ch, host, letters) {
  const strokes = glyph(ch);
  const S = 4.0, OX = 600 - 50 * S, OY = 470 - 70 * S; // grid -> stage
  const T = ([x, y]) => [OX + x * S, OY + y * S];
  const root = g.sprite('', { x: 0, y: 0, s: 1, layer: 'mid' });
  const tracks = strokes.map((s) => s.map(T));
  root.draw(`${tracks.map((t) => `<path d="${pathD(t)}" fill="none" stroke="#efe4ff" stroke-width="64" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
    ${tracks.map((t) => `<path d="${pathD(t)}" fill="none" stroke="#c9a7f5" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>`).join('')}`);
  await g.word(letters ? (ch === ch.toUpperCase() ? `big ${ch}` : `little ${ch}`) : ch, host);
  const tr = g.attempt(letters ? 'ela.write.letters' : 'math.cc.write');
  for (let si = 0; si < tracks.length; si++) {
    const pts = sample(tracks[si]);
    const DOT = Math.max(6, Math.round(pts.length / 5)); // stepping dots for the tap alternative
    const ui = document.createElementNS(svgNS, 'g'); g.layers.ui.append(ui);
    const ink = document.createElementNS(svgNS, 'path'); ink.setAttribute('fill', 'none'); ink.setAttribute('stroke', ['#ff6fa5', '#5ab0ff', '#ffb000', '#3fbf7f', '#a970ff'][si % 5]); ink.setAttribute('stroke-width', '40'); ink.setAttribute('stroke-linecap', 'round'); ink.setAttribute('stroke-linejoin', 'round');
    g.layers.mid.append(ink);
    const dots = []; for (let k = DOT; k < pts.length - 2; k += DOT) dots.push(k); dots.push(pts.length - 1);
    const [sx, sy] = pts[0], [ax, ay] = pts[Math.min(8, pts.length - 1)];
    const ang = (Math.atan2(ay - sy, ax - sx) * 180) / Math.PI;
    ui.innerHTML = `${dots.map((k) => `<circle class="tdot" data-k="${k}" cx="${pts[k][0]}" cy="${pts[k][1]}" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/>`).join('')}
      <g class="tstart" transform="translate(${sx} ${sy})"><circle r="34" fill="#6fd38a" stroke="${INK}" stroke-width="5"><animate attributeName="r" values="30;38;30" dur="1.2s" repeatCount="indefinite"/></circle><text y="12" text-anchor="middle" font-size="34" font-weight="800" fill="#fff" font-family="Baloo 2, Nunito, system-ui">${si + 1}</text></g>
      <g transform="translate(${sx} ${sy}) rotate(${ang}) translate(58 0)"><path d="M-18 -16 L10 0 L-18 16Z" fill="${INK}"/></g>`;
    let idx = 0, tracing = false, wrongStarts = 0;
    const tol = 30 * S * 0.32; // ~38 stage units around the line (generous)
    const advance = (p, windowSize) => {
      let best = -1;
      for (let j = idx; j < Math.min(pts.length, idx + windowSize); j++) if (Math.hypot(pts[j][0] - p.x, pts[j][1] - p.y) < tol * (j > idx + 10 ? 1.6 : 2.2)) best = j;
      if (best > idx) { idx = best; ink.setAttribute('d', pathD(pts.slice(0, idx + 1))); ui.querySelectorAll('.tdot').forEach((d) => { if (+d.dataset.k <= idx) d.setAttribute('fill', '#ffd65a'); }); if (Math.random() < 0.25) g.sfx('tap'); }
      return best >= 0;
    };
    await g.hold((resolve) => {
      const done = () => { g.svg.removeEventListener('pointerdown', down); g.svg.removeEventListener('pointermove', move); g.svg.removeEventListener('pointerup', up); resolve(); };
      const finished = () => idx >= pts.length - 3;
      const down = async (e) => {
        e.preventDefault(); const p = g.toSvg(e);
        const ok = advance(p, idx === 0 ? 6 : DOT + 6);
        if (ok) { tracing = true; } else if (idx === 0) {
          wrongStarts++; g.nope(null);
          if (wrongStarts === 2) { tr.miss(); g.say(host, 'Start at the green dot!').catch(() => {}); }
          if (wrongStarts === 4) { tr.assist(); demo(g, pts).catch(() => {}); }
        }
        if (finished()) done();
      };
      const move = (e) => { if (!tracing) return; advance(g.toSvg(e), 14); if (finished()) done(); };
      const up = () => { tracing = false; };
      g.svg.addEventListener('pointerdown', down); g.svg.addEventListener('pointermove', move); g.svg.addEventListener('pointerup', up);
      g.cleanups.push(done);
    });
    ink.setAttribute('d', pathD(pts)); g.sfx('sparkle'); g.fx('sparkle', pts[pts.length - 1][0], pts[pts.length - 1][1], 8);
    ui.remove();
  }
  tr.done(`traced ${ch}`);
  g.sfx('magic'); g.fx('stars', 600, 470, 18);
  await g.wait(0.6);
}

// a sparkle travels along the stroke to show the way
async function demo(g, pts) {
  const s = g.sprite(`<circle r="22" fill="#fff6a8" stroke="#ffd65a" stroke-width="6"/>`, { x: pts[0][0], y: pts[0][1], layer: 'fx' });
  await g.tween(1.8, (t) => { const k = Math.min(pts.length - 1, Math.floor(t * (pts.length - 1))); s.set({ x: pts[k][0], y: pts[k][1] }); });
  s.remove('none');
}

const letters = makeDef('letters'), numbers = makeDef('numbers');
export default { variants: { 'letter-trace': letters, 'number-trace': numbers } };
