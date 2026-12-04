// Unicorn Art Studio (creative). Free drawing with crayon, marker, rainbow, sparkle and glitter
// brushes; coloring pages with tap-to-fill (a spreading color animation) or brush coloring;
// a sticker scene; and magic animation, where the child's drawing comes alive and plays with
// Rainbow. Pictures are saved only on this device (store 'drawings', newest 12; shown in the castle).
import { css, art } from '../kit.js';
import { store } from '../../util.js';
import { audio } from '../../audio.js';
import { INK, star } from '../../art/characters.js';

const P = { x: 280, y: 180, w: 640, h: 480 }; // the paper, in stage units (4:3 like the castle frames)
const K = 1.5; // canvas pixels per stage unit
const COLORS = [['#ff5a6e', 'red'], ['#ffa94d', 'orange'], ['#ffd65a', 'yellow'], ['#6fd38a', 'green'], ['#8cc8ff', 'sky blue'], ['#4f7fe0', 'blue'],
  ['#9b6fe0', 'purple'], ['#ff8fc0', 'pink'], ['#a0704a', 'brown'], ['#3a2e4a', 'black'], ['#ffffff', 'white'], ['#e8b923', 'gold']];
const SIZES = [[8, 'thin'], [16, 'medium'], [30, 'thick']];
const TOOLS = [['crayon', 'crayon'], ['marker', 'marker'], ['rainbow', 'rainbow brush'], ['sparkle', 'sparkle brush'], ['glitter', 'glitter'], ['eraser', 'eraser']];
const STICKERS = ['star', 'heart', 'flower', 'butterfly', 'sun', 'cloud', 'moon', 'rocket', 'planet', 'tree', 'fish', 'shell', 'starfish', 'balloon', 'cupcake', 'crown', 'puppy', 'frog', 'duck', 'bee', 'bird', 'present', 'cake', 'gem'];

css('art', `
.art-cv { position: absolute; touch-action: none; z-index: 2; border-radius: 6px; }
.art-cv.multiply { mix-blend-mode: multiply; }
.art-cv.off { pointer-events: none; }
.art-cv.hide { display: none; }
.game[data-game="art"] .g-tray { flex-direction: column; flex-wrap: nowrap; align-items: stretch; min-width: 0; gap: 4px; padding-top: 6px; }
.ar-row { display: flex; gap: 7px; overflow-x: auto; width: 100%; min-width: 0; padding: 3px 4px 6px; scrollbar-width: none; justify-content: safe center; }
.ar-row::-webkit-scrollbar { display: none; }
.ar-row button { flex: none; width: 54px; height: 54px; border-radius: 16px; border-width: 3px; box-shadow: 0 3px 0 var(--ink); padding: 3px; }
.ar-row button.sw { width: 44px; height: 44px; border-radius: 50%; }
.ar-row button.sw.on { transform: translateY(-3px) scale(1.08); }
.ar-sel { outline: none; }
.ar-region { cursor: pointer; }
.ar-alive .eye i { display: block; }
@media (max-height: 520px) and (orientation: landscape) {
  .game[data-game="art"] .g-tray { flex-direction: row !important; align-items: center; padding-top: 4px; }
  .game[data-game="art"] .ar-row { flex: 1 1 0; width: auto; padding: 2px; gap: 5px; }
  .game[data-game="art"] .ar-row button { width: 44px; height: 44px; margin-top: 0; }
}
`);

const ico = (inner, vb = '-50 -50 100 100') => `<svg viewBox="${vb}">${inner}</svg>`;
const S5 = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const TOOL_ICON = {
  crayon: `<g ${S5} transform="rotate(35)"><rect x="-12" y="-30" width="24" height="56" rx="4" fill="COL"/><path d="M-12 -30 L0 -46 L12 -30Z" fill="COL"/><path d="M-12 -8 H12" stroke-width="3"/></g>`,
  marker: `<g ${S5} transform="rotate(35)"><rect x="-13" y="-22" width="26" height="54" rx="8" fill="#fff"/><path d="M-9 -22 L-6 -40 H6 L9 -22Z" fill="COL"/><rect x="-13" y="6" width="26" height="12" fill="COL"/></g>`,
  rainbow: `<g fill="none" stroke-width="8" stroke-linecap="round"><path d="M-34 20 A34 34 0 0 1 34 20" stroke="#ff5a6e"/><path d="M-24 20 A24 24 0 0 1 24 20" stroke="#ffd65a"/><path d="M-14 20 A14 14 0 0 1 14 20" stroke="#8cc8ff"/></g>`,
  sparkle: `<g ${S5}>${star(-10, 0, 22, '#ffd65a', '')}${star(22, -20, 11, '#fff6a8', 'stroke-width="3"')}${star(20, 24, 9, '#fff', 'stroke-width="3"')}</g>`,
  glitter: `<g stroke="${INK}" stroke-width="2.5">${[[-20, -16, '#ff8fc0'], [6, -24, '#ffd65a'], [22, -2, '#8cc8ff'], [-6, 6, '#e8b923'], [-24, 22, '#9b6fe0'], [14, 24, '#6fd38a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join('')}</g>`,
  eraser: `<g ${S5} transform="rotate(-30)"><rect x="-30" y="-16" width="60" height="32" rx="7" fill="#ff9fc4"/><path d="M6 -16 V16" /><rect x="6" y="-16" width="24" height="32" rx="6" fill="#fff"/></g>`,
};
const BTN = {
  undo: ico(`<path d="M-20 -10 H10 A20 20 0 0 1 10 30 H-10" fill="none" ${S5} stroke-width="8"/><path d="M-34 -10 L-16 -28 V8Z" fill="${INK}"/>`),
  clear: ico(`<g ${S5}><rect x="-26" y="-20" width="52" height="54" rx="6" fill="#fff"/><path d="M-34 -24 H34 M-10 -24 V-34 H10 V-24 M-10 -8 V22 M10 -8 V22"/></g>`),
  save: ico(`<g ${S5}><rect x="-36" y="-30" width="72" height="60" rx="6" fill="#bfe6ff" stroke="#e3b072" stroke-width="8"/><path d="M-26 22 L-6 -4 L8 12 L18 2 L28 22Z" fill="#8ee6a8" stroke-width="3"/><path d="M0 -46 C-12 -56 -24 -44 0 -30 C24 -44 12 -56 0 -46Z" fill="#ff6fa5" stroke-width="3"/></g>`),
  magic: ico(`<g ${S5}><path d="M-30 34 L14 -10" stroke-width="10"/><path d="M-30 34 L14 -10" stroke="#c9a7f5" stroke-width="5"/>${star(20, -18, 20, '#ffd65a', '')}</g>`),
  back: ico(`<g ${S5}><path d="M-34 0 L0 -32 L34 0 V34 H-34Z" fill="#ffd65a"/><rect x="-10" y="10" width="20" height="24" fill="#ff9fc4"/></g>`),
  fill: ico(`<g ${S5}><path d="M-26 -14 L6 -38 L30 -6 L-2 18Z" fill="#fff"/><path d="M-26 -14 L-2 18 L30 -6" fill="#8cc8ff"/><path d="M30 -6 Q42 14 34 30 Q24 14 30 -6Z" fill="#8cc8ff"/></g>`),
  brush: ico(`<g ${S5} transform="rotate(35)"><rect x="-7" y="-10" width="14" height="46" rx="5" fill="#c98d5e"/><path d="M-10 -10 Q-12 -32 0 -46 Q12 -32 10 -10Z" fill="#ff8fc0"/></g>`),
  bigger: ico(`<g ${S5}><circle r="34" fill="#fff"/><path d="M-18 0 H18 M0 -18 V18" stroke-width="8"/></g>`),
  smaller: ico(`<g ${S5}><circle r="34" fill="#fff"/><path d="M-18 0 H18" stroke-width="8"/></g>`),
  turn: ico(`<g ${S5} fill="none"><path d="M-24 12 A28 28 0 1 1 18 22" stroke-width="7"/><path d="M8 10 L22 26 L30 6Z" fill="${INK}" stroke-width="2"/></g>`),
  flip: ico(`<g ${S5}><path d="M-6 -30 L-36 26 H-6Z" fill="#8cc8ff"/><path d="M6 -30 L36 26 H6Z" fill="#fff"/></g>`),
  remove: ico(`<g ${S5}><circle r="34" fill="#ff9fc4"/><path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke-width="8"/></g>`),
  scene: ico(`<g ${S5}><rect x="-38" y="-30" width="76" height="60" rx="6" fill="#bfe6ff"/><path d="M-38 12 Q0 -2 38 12 V30 H-38Z" fill="#8ee6a8"/><circle cx="20" cy="-12" r="9" fill="#ffd65a"/></g>`),
  bounce: ico(`<g ${S5}><circle cy="-14" r="16" fill="#ff8fc0"/><path d="M-30 34 H30" /><path d="M-18 14 Q-26 24 -18 30 M18 14 Q26 24 18 30" fill="none" stroke-width="3"/></g>`),
  float: ico(`<g ${S5}><ellipse cy="-8" rx="22" ry="26" fill="#8cc8ff"/><path d="M0 18 Q-8 30 4 40" fill="none" stroke-width="3"/></g>`),
  fly: ico(`<g ${S5}><path d="M-34 10 Q-10 -40 34 -14" fill="none" stroke-dasharray="6 8" stroke-width="4"/>${star(30, -16, 14, '#ffd65a', 'stroke-width="3"')}<path d="M-38 14 L-24 4 L-24 22Z" fill="#c9a7f5"/></g>`),
  dance: ico(`<g ${S5}><circle cy="-6" r="18" fill="#ffd65a"/><path d="M-26 -30 L-34 -40 M26 -30 L34 -40 M-20 30 L-28 40 M20 30 L28 40" stroke-width="6"/><path d="M-34 -10 l6 -6 M30 8 l6 -6" stroke-width="3"/></g>`),
  draw: ico(`<g ${S5}><path d="M-30 30 L-24 10 L18 -32 L32 -18 L-10 24Z" fill="#ffd65a"/><path d="M-30 30 L-24 10 L-10 24Z" fill="#ffd1a8"/></g>`),
};

// ---- coloring pages (local coords 0..640 x 0..480); every [data-r] shape is a fillable region ----
const cp = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const starP = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return d + 'Z'; };
const petals = (cx, cy, r) => [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return cp(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.62); }).join(' ');
const R = (d, name) => `<path data-r="${name}" class="ar-region" d="${d}" fill="#fff"/>`;
const PAGES = {
  unicorn: { label: 'Unicorn', regions: [
    R('M0 0 H640 V480 H0Z', 'sky'), R('M0 380 Q320 330 640 380 V480 H0Z', 'grass'), R(cp(560, 80, 42), 'sun'),
    R('M120 140 A120 120 0 0 1 340 120 L320 150 A90 90 0 0 0 150 160Z', 'rainbow'),
    R('M190 255 Q110 230 100 330 Q140 300 170 320 Q150 290 200 285Z', 'tail'),
    R('M212 300 H242 V392 H212Z', 'leg'), R('M262 310 H292 V392 H262Z', 'leg'), R('M356 310 H386 V392 H356Z', 'leg'), R('M406 300 H436 V392 H406Z', 'leg'),
    R('M190 270 a130 70 0 1 0 260 0 a130 70 0 1 0 -260 0', 'body'),
    R('M390 250 L420 150 L470 168 L446 270Z', 'neck'), R('M420 160 a58 38 -10 1 0 116 0 a58 38 -10 1 0 -116 0', 'head'),
    R('M462 128 L486 46 L504 132Z', 'horn'), R('M424 140 Q388 170 392 226 Q408 204 420 236 Q424 196 446 182 Q440 160 460 130Z', 'mane'),
  ], ink: `<circle cx="496" cy="152" r="6" fill="${INK}"/><path d="M520 170 q8 4 12 0" fill="none" stroke="${INK}" stroke-width="4"/>` },
  castle: { label: 'Castle', regions: [
    R('M0 0 H640 V480 H0Z', 'sky'), R('M0 400 H640 V480 H0Z', 'grass'), R('M60 70 a30 22 0 0 1 56 -8 a26 20 0 0 1 40 18 H60Z', 'cloud'),
    R('M120 170 H210 V400 H120Z', 'tower'), R('M430 170 H520 V400 H430Z', 'tower'), R('M210 230 H430 V400 H210Z', 'wall'),
    R('M110 170 L165 80 L220 170Z', 'roof'), R('M420 170 L475 80 L530 170Z', 'roof'), R('M250 230 L320 150 L390 230Z', 'roof'),
    R('M280 400 V340 Q320 292 360 340 V400Z', 'door'), R(cp(165, 230, 18), 'window'), R(cp(475, 230, 18), 'window'), R(cp(320, 200, 14), 'window'),
    R('M165 80 V40 L200 52 L165 64', 'flag'), R('M475 80 V40 L510 52 L475 64', 'flag'),
  ], ink: `<path d="M210 230 V214 H230 V230 M250 230 M410 230 V214 H430 V230" fill="none" stroke="${INK}" stroke-width="5"/>` },
  kitten: { label: 'Kitten', regions: [
    R('M0 0 H640 V480 H0Z', 'wall'), R('M80 420 a240 50 0 1 0 480 0 a240 50 0 1 0 -480 0', 'rug'),
    R('M420 360 Q520 340 520 260 Q540 250 540 270 Q540 370 430 390Z', 'tail'),
    R('M200 330 a120 90 0 1 0 240 0 a120 90 0 1 0 -240 0', 'body'), R('M250 136 L262 70 L300 120Z', 'ear'), R('M390 136 L378 70 L340 120Z', 'ear'),
    R(cp(320, 190, 82), 'head'), R(cp(530, 400, 42), 'yarn'), R('M250 410 a30 18 0 1 0 60 0 a30 18 0 1 0 -60 0', 'paw'), R('M330 410 a30 18 0 1 0 60 0 a30 18 0 1 0 -60 0', 'paw'),
  ], ink: `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"><circle cx="290" cy="180" r="7" fill="${INK}"/><circle cx="350" cy="180" r="7" fill="${INK}"/><path d="M312 204 L320 212 L328 204 M320 212 Q312 224 302 220 M320 212 Q328 224 338 220 M250 200 H200 M250 212 L204 226 M390 200 H440 M390 212 L436 226 M498 380 Q530 400 560 386 M500 410 Q530 420 566 404"/></g>` },
  garden: { label: 'Flower garden', regions: [
    R('M0 0 H640 V480 H0Z', 'sky'), R('M0 360 Q160 330 320 360 Q480 390 640 350 V480 H0Z', 'grass'), R(cp(80, 70, 40), 'sun'),
    ...[[170, 210, 26], [330, 160, 32], [500, 220, 26]].flatMap(([x, y, r]) => [
      R(`M${x - 5} ${y + r} H${x + 5} V400 H${x - 5}Z`, 'stem'), R(`M${x} ${y + r + 90} q40 -40 70 -10 q-30 30 -70 10Z`, 'leaf'),
      R(petals(x, y, r), 'petals'), R(cp(x, y, r * 0.55), 'flower middle'),
    ]),
    R('M430 90 q-30 -40 -50 -10 q20 30 50 10Z M430 90 q30 -40 50 -10 q-20 30 -50 10Z', 'butterfly'),
  ], ink: `<path d="M430 70 V110" stroke="${INK}" stroke-width="5"/>` },
  mermaid: { label: 'Mermaid', regions: [
    R('M0 0 H640 V480 H0Z', 'sea'), R('M0 420 Q320 380 640 420 V480 H0Z', 'sand'),
    R('M80 420 Q60 340 90 280 Q110 340 100 420Z', 'seaweed'), R('M560 420 Q590 330 560 260 Q530 330 545 420Z', 'seaweed'),
    R('M286 250 Q270 330 300 380 Q330 420 380 410 L420 450 L430 380 L384 380 Q340 330 354 250Z', 'tail'),
    R('M284 170 Q320 150 356 170 L354 252 Q320 262 286 252Z', 'body'), R('M290 190 a16 14 0 1 0 30 0 a16 14 0 1 0 -30 0 M322 190 a16 14 0 1 0 30 0 a16 14 0 1 0 -30 0', 'shell top'),
    R('M260 120 Q250 60 320 50 Q390 60 382 130 Q392 200 360 230 Q370 160 360 130 Q320 140 286 130 Q270 170 282 230 Q250 190 260 120Z', 'hair'),
    R(cp(320, 110, 40), 'face'), R('M450 140 q50 -40 90 0 q-40 40 -90 0Z M450 140 L430 120 V160Z', 'fish'),
    R(cp(200, 120, 14), 'bubble'), R(cp(220, 80, 9), 'bubble'), R(cp(470, 300, 22), 'shell'),
  ], ink: `<circle cx="306" cy="110" r="5" fill="${INK}"/><circle cx="334" cy="110" r="5" fill="${INK}"/><path d="M310 126 q10 8 20 0" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="520" cy="134" r="5" fill="${INK}"/>` },
  rocket: { label: 'Rocket', regions: [
    R('M0 0 H640 V480 H0Z', 'space'), R(cp(520, 360, 70), 'planet'), R('M430 370 Q520 330 610 350 Q620 362 610 366 Q520 350 430 386Z', 'ring'),
    R(starP(90, 80, 26), 'star'), R(starP(560, 90, 20), 'star'), R(starP(130, 380, 18), 'star'), R(cp(80, 230, 26), 'moon'),
    R('M320 40 Q380 110 380 260 H260 Q260 110 320 40Z', 'rocket'), R(cp(320, 160, 30), 'window'),
    R('M260 200 L210 290 L260 280Z', 'fin'), R('M380 200 L430 290 L380 280Z', 'fin'), R('M290 260 H350 L320 340Z', 'flame'),
  ], ink: '' },
};
const pageMarkup = (id) => `<g class="ar-page">${PAGES[id].regions.join('')}<g pointer-events="none">${PAGES[id].ink}</g></g>`;
const PAGE_STROKE = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;

export default {
  levels: [{ name: 'Unicorn Art Studio' }],
  async play(g) {
    const rb = g.addActor('rainbow', { x: 330, y: 150, s: 0.3 });
    const talk = (t, o) => { audio.stopSpeech(); g.say('rainbow', t, o).catch(() => {}); };
    const started = Date.now(); let breakAt = started + 240000;

    // paper (white, with a soft shadow) and the drawing canvas laid exactly over it
    const paper = g.sprite(`<rect x="8" y="10" width="${P.w}" height="${P.h}" rx="14" fill="#000" opacity=".12"/><rect width="${P.w}" height="${P.h}" rx="12" fill="#fff" stroke="#e3b072" stroke-width="8"/>`, { x: P.x, y: P.y, layer: 'back' });
    const cv = document.createElement('canvas'); cv.width = P.w * K; cv.height = P.h * K; cv.className = 'art-cv hide';
    g.stageBox.append(cv); g.cleanups.push(() => cv.remove());
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function placeCv() {
      const m = g.svg.getScreenCTM(); if (!m) return; const box = g.stageBox.getBoundingClientRect();
      const pt = (x, y) => { const p = g.svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(m); };
      const a = pt(P.x, P.y), b = pt(P.x + P.w, P.y + P.h);
      Object.assign(cv.style, { left: `${a.x - box.left}px`, top: `${a.y - box.top}px`, width: `${b.x - a.x}px`, height: `${b.y - a.y}px` });
    }
    const ro = new ResizeObserver(() => requestAnimationFrame(() => { placeCv(); if (lastAct && actSps.length) actions(...lastAct); })); ro.observe(g.stageBox); g.cleanups.push(() => ro.disconnect());
    const setTray = (html, fn) => { g.tray(html, fn); requestAnimationFrame(placeCv); };
    // big round action buttons under the paper (keeps the tray to tools and colors)
    let actSps = [], lastAct = null;
    function actions(keys, fn) {
      actSps.forEach((sp) => sp.remove('none')); actSps = [];
      const step = 114, x0 = keys.length > 4 ? 312 : 882 - step * (keys.length - 1);
      const wide = g.view && g.view.x1 > 1180; lastAct = [keys, fn];
      const at = (i) => (wide ? { x: 1000 + (i % 2) * 114, y: 240 + Math.floor(i / 2) * 114 } : { x: x0 + i * step, y: 750 });
      actSps = keys.map((k, i) => {
        const icon = (k === 'size' ? sizeIcon() : BTN[k]).replace('<svg viewBox', '<svg x="-44" y="-44" width="88" height="88" viewBox');
        const sp = g.sprite(`<circle r="56" fill="#fff" stroke="${INK}" stroke-width="5"/>${icon}`, { ...at(i), layer: 'ui', r: 60 });
        sp.g.dataset.a = k; sp.g.setAttribute('role', 'button'); sp.g.setAttribute('aria-label', k);
        sp.g.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); if (!g.clock.cancelled) { sp.set({ s: 0.9 }); sp.to({ s: 1 }, 0.15).catch(() => {}); fn({ dataset: { a: k } }); } });
        return sp;
      });
    }
    const noActions = () => { actSps.forEach((sp) => sp.remove('none')); actSps = []; lastAct = null; };

    // ---- brushes ----
    let color = COLORS[5][0], size = 1, tool = 'marker', hue = 0, lastSpark = 0, drawn = false;
    const undo = []; const pushUndo = (fn) => { undo.push(fn); if (undo.length > 10) undo.shift(); };
    const snap = () => { const d = ctx.getImageData(0, 0, cv.width, cv.height); pushUndo(() => ctx.putImageData(d, 0, 0)); };
    let last = null;
    const toCv = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * cv.width, y: ((e.clientY - r.top) / r.height) * cv.height }; };
    const dot = (x, y, r, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; };
    function sparkleAt(x, y, r) {
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = Math.random() < 0.5 ? '#fff6a8' : '#ffffff'; ctx.strokeStyle = '#e8b923'; ctx.lineWidth = 2;
      ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    function stroke(a, b) {
      const w = SIZES[size][0] * K, dist = Math.hypot(b.x - a.x, b.y - a.y);
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      if (tool === 'crayon') {
        const n = Math.max(1, Math.ceil(dist / 2));
        for (let i = 0; i < n; i++) { const t = i / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; for (let k = 0; k < 5; k++) dot(x + (Math.random() - 0.5) * w, y + (Math.random() - 0.5) * w, Math.random() * w * 0.16 + 1, color, 0.55); }
      } else if (tool === 'glitter') {
        const n = Math.max(2, Math.ceil(dist / 3));
        for (let i = 0; i < n; i++) { const t = Math.random(), x = a.x + (b.x - a.x) * t + (Math.random() - 0.5) * w * 1.8, y = a.y + (b.y - a.y) * t + (Math.random() - 0.5) * w * 1.8; dot(x, y, Math.random() * 3 + 1.5, Math.random() < 0.5 ? color : ['#e8b923', '#ff8fc0', '#8cc8ff', '#ffffff', '#9b6fe0'][(Math.random() * 5) | 0]); }
      } else {
        ctx.strokeStyle = tool === 'rainbow' ? `hsl(${(hue = (hue + dist * 0.5) % 360)},90%,62%)` : color;
        ctx.lineWidth = tool === 'eraser' ? w * 1.7 : w;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (tool === 'sparkle') { lastSpark += dist; if (lastSpark > 46) { lastSpark = 0; ctx.globalCompositeOperation = 'source-over'; sparkleAt(b.x + (Math.random() - 0.5) * w * 2, b.y + (Math.random() - 0.5) * w * 2, w * 0.7 + 6); } }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    cv.addEventListener('pointerdown', (e) => {
      if (cv.classList.contains('off')) return; e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch {}
      snap(); last = toCv(e); drawn = true; stroke(last, { x: last.x + 0.1, y: last.y + 0.1 });
      audio.sfx(tool === 'sparkle' || tool === 'glitter' ? 'twinkle' : tool === 'eraser' ? 'scrub' : 'tap');
    });
    cv.addEventListener('pointermove', (e) => { if (!last) return; const p = toCv(e); stroke(last, p); last = p; });
    const up = () => { last = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    const colorRow = () => `<div class="ar-row">${COLORS.map(([c, n]) => `<button class="sw ${c === color ? 'on' : ''}" data-color="${c}" aria-label="${n}" style="background:${c}"></button>`).join('')}</div>`;
    const sizeIcon = () => ico(`<circle r="${[8, 15, 24][size]}" fill="${color === '#ffffff' ? '#ddd' : color}" stroke="${INK}" stroke-width="4"/>`);
    function pickColor(c) { color = c; audio.sfx('pop'); const n = COLORS.find((x) => x[0] === c)[1]; g.word(n, 'rainbow').catch(() => {}); rb.act('nod', 0.6).catch(() => {}); }

    async function save(rasterize) {
      try {
        const out = document.createElement('canvas'); out.width = 640; out.height = 480; const o = out.getContext('2d');
        o.fillStyle = '#fff'; o.fillRect(0, 0, 640, 480);
        await rasterize(o);
        const list = store.get('drawings', []); list.push({ src: out.toDataURL('image/jpeg', 0.72), t: Date.now() }); store.set('drawings', list.slice(-12));
        audio.sfx('tada'); g.fx('hearts', 600, 400); g.fx('sparkle', 600, 300, 20); rb.act('cheer', 1).catch(() => {});
        talk('Saved! Your picture is hanging in the castle gallery now.');
      } catch (e) { if (e !== 'exit') { console.warn(e); talk('Oops, I could not save that one.'); } }
    }
    const svgImage = (inner) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img); img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">${inner}</svg>`);
    });

    // ====================== modes ======================
    async function drawMode() {
      cv.className = 'art-cv'; placeCv(); undo.length = 0;
      await new Promise((r) => requestAnimationFrame(r)); placeCv();
      const render = () => setTray(`<div class="ar-row">${TOOLS.map(([t, n]) => `<button data-tool="${t}" class="${tool === t ? 'on' : ''}" aria-label="${n}">${ico(TOOL_ICON[t].replace(/COL/g, color))}</button>`).join('')}
</div>${colorRow()}`, onTray) || actions(['size', 'undo', 'clear', 'magic', 'save', 'back'], onTray);
      let done;
      const onTray = async (b) => {
        const { tool: t, color: c, a } = b.dataset;
        if (t) { tool = t; audio.sfx('tap'); talk(TOOLS.find((x) => x[0] === t)[1] + (t === 'eraser' ? '. Rub out a little bit.' : '!')); }
        else if (c) pickColor(c);
        else if (a === 'size') { size = (size + 1) % 3; audio.sfx('pop'); g.word(SIZES[size][1], 'rainbow').catch(() => {}); }
        else if (a === 'undo') { const f = undo.pop(); if (f) { f(); audio.sfx('whoosh'); } else audio.sfx('gentle'); }
        else if (a === 'clear') { snap(); ctx.clearRect(0, 0, cv.width, cv.height); drawn = false; audio.sfx('whoosh'); talk('A clean page! You can tap undo to bring it back.'); }
        else if (a === 'save') return save(async (o) => o.drawImage(cv, 0, 0, 640, 480));
        else if (a === 'magic') { noActions(); const r = await alive(); render(); return; }
        else if (a === 'back') return done();
        render();
      };
      render();
      talk('Pick a brush and a color, then draw with your finger! Tap the magic wand to make your drawing come alive.');
      g.current = { who: 'rainbow', text: 'Pick a brush and a color, then draw with your finger!', ar: 'اختاري فرشاة ولوناً وارسمي بإصبعك' };
      await g.hold((res) => { done = res; });
      cv.className = 'art-cv hide'; noActions();
    }

    // drawing comes alive
    async function alive() {
      const W = cv.width, H = cv.height, d = ctx.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { audio.sfx('gentle'); talk('Draw something first, then tap the magic wand!'); return false; }
      x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 6); x1 = Math.min(W, x1 + 6); y1 = Math.min(H, y1 + 6);
      const c2 = document.createElement('canvas'); c2.width = x1 - x0; c2.height = y1 - y0; c2.getContext('2d').drawImage(cv, x0, y0, c2.width, c2.height, 0, 0, c2.width, c2.height);
      const src = c2.toDataURL('image/png');
      const w = c2.width / K, h = c2.height / K, sc = Math.min(1.4, 300 / Math.max(w, h));
      cv.className = 'art-cv hide'; paper.g.style.display = 'none';
      const eyes = `<g class="eyes" transform="translate(0 ${-h * 0.18})">${[-1, 1].map((s) => `<g transform="translate(${s * Math.min(26, w / 5)} 0)"><circle r="14" fill="#fff" stroke="${INK}" stroke-width="3"/><circle class="pupil" cx="3" cy="2" r="6" fill="${INK}"/></g>`).join('')}</g>`;
      const pet = g.sprite(`<image href="${src}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/>${eyes}`, { x: P.x + (x0 + x1) / 2 / K, y: P.y + (y0 + y1) / 2 / K, s: 1, layer: 'actors' });
      audio.sfx('magic'); g.fx('sparkle', pet.x, pet.y, 24); g.fx('stars', pet.x, pet.y, 10);
      await pet.to({ x: 600, y: 420, s: sc }, 0.8).catch(() => {});
      talk('Abracadabra! Your drawing came alive! What should it do?');
      let stop = null, mode = '';
      const home = { x: 600, y: 420 };
      function run(m) {
        stop?.(); rb.pose('idle'); mode = m; pet.set({ rot: 0, flip: 1, ...home, s: sc });
        rb.x = 330; rb.y = 150; rb.place();
        if (m === 'bounce') { audio.sfx('boing'); talk('Boing, boing! Bounce!'); stop = g.loop((dt, t) => { const ph = (t * 1.6) % 1; pet.set({ y: home.y - Math.sin(ph * Math.PI) * 170, s: sc * (ph < 0.08 || ph > 0.92 ? 1.06 : 1) }); if (ph < 0.02) audio.sfx('boing'); }); }
        if (m === 'float') { audio.sfx('bubble'); talk('Floating gently, like a balloon.'); stop = g.loop((dt, t) => pet.set({ x: home.x + Math.sin(t * 0.7) * 120, y: home.y - 60 + Math.sin(t * 1.3) * 40, rot: Math.sin(t) * 8 })); }
        if (m === 'fly') { audio.sfx('whoosh'); talk('Up, up and away! Fly with me!'); rb.pose('fly'); stop = g.loop((dt, t) => { const a = t * 0.9; const x = 600 + Math.cos(a) * 250, y = 380 + Math.sin(a) * 140; pet.set({ x, y, flip: Math.sin(a) > 0 ? -1 : 1, rot: Math.sin(t * 3) * 6 }); rb.x = 600 + Math.cos(a - 0.7) * 250; rb.y = 380 + 120 + Math.sin(a - 0.7) * 140; rb.dir = Math.sin(a - 0.7) > 0 ? -1 : 1; rb.place(); }); }
        if (m === 'dance') { const gr = audio.groove('bouncy'); talk('Dance party! Wiggle, wiggle!'); rb.pose('dance'); const l = g.loop((dt, t) => pet.set({ rot: Math.sin(t * 6) * 16, y: home.y - Math.abs(Math.sin(t * 6)) * 40, s: sc * (1 + Math.sin(t * 12) * 0.03) })); stop = () => { l(); gr.stop(); }; }
        g.fx('sparkle', pet.x, pet.y, 10);
      }
      const look = g.loop((dt, t) => { pet.g.querySelectorAll('.pupil').forEach((p) => { p.setAttribute('cx', (Math.sin(t * 1.7) * 5).toFixed(1)); p.setAttribute('cy', (Math.cos(t * 1.3) * 4).toFixed(1)); }); });
      let done;
      setTray(`<div class="ar-row">${['bounce', 'float', 'fly', 'dance'].map((m) => `<button data-m="${m}" aria-label="${m}">${BTN[m]}</button>`).join('')}<button data-m="draw" aria-label="back to drawing">${BTN.draw}</button></div>`, (b) => { if (b.dataset.m === 'draw') done(); else run(b.dataset.m); });
      g.current = { who: 'rainbow', text: 'Your drawing came alive! Make it bounce, float, fly or dance.', ar: 'رسمتكِ صارت حية! اجعليها تقفز أو تطير أو ترقص' };
      pet.g.addEventListener('pointerdown', () => { audio.sfx('giggle'); g.fx('hearts', pet.x, pet.y - 40, 6); });
      await g.hold((res) => { done = res; });
      stop?.(); look(); rb.pose('idle'); rb.x = 330; rb.y = 150; rb.dir = 1; rb.place();
      await pet.to({ x: P.x + (x0 + x1) / 2 / K, y: P.y + (y0 + y1) / 2 / K, s: 1, rot: 0 }, 0.5).catch(() => {});
      pet.remove('none'); paper.g.style.display = ''; cv.className = 'art-cv'; placeCv();
      talk('Back to drawing!');
      return true;
    }

    async function colorMode() {
      const id = await g.menu(Object.entries(PAGES).map(([k, p]) => ({ id: k, label: p.label, art: `<g transform="translate(-72 -54) scale(.225)" ${PAGE_STROKE}>${pageMarkup(k)}</g>` })), 'Which picture shall we color?', 'rainbow');
      const page = g.sprite(`<g ${PAGE_STROKE}>${pageMarkup(id)}</g><defs class="ar-defs"></defs>`, { x: P.x, y: P.y, layer: 'mid' });
      const defs = page.g.querySelector('.ar-defs'); let n = 0, fillMode = true;
      ctx.clearRect(0, 0, cv.width, cv.height); undo.length = 0; cv.className = 'art-cv multiply off'; placeCv();
      if (color === '#ffffff') color = COLORS[0][0];
      page.g.addEventListener('pointerdown', async (e) => {
        const el = e.target.closest('[data-r]'); if (!el || !fillMode) return; e.preventDefault();
        const p = g.toSvg(e), lx = p.x - P.x, ly = p.y - P.y, prev = el.getAttribute('fill'), col = color;
        if (prev === col) return;
        pushUndo(() => el.setAttribute('fill', prev));
        const cid = `arc${++n}`; const clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath'); clip.id = cid;
        const shape = el.cloneNode(); shape.removeAttribute('data-r'); shape.removeAttribute('class'); clip.append(shape); defs.append(clip);
        const circ = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        Object.entries({ cx: lx, cy: ly, r: 0, fill: col, stroke: 'none', 'clip-path': `url(#${cid})`, 'pointer-events': 'none' }).forEach(([k, v]) => circ.setAttribute(k, v));
        el.after(circ); audio.sfx('splash');
        const bb = el.getBBox(); const maxR = Math.max(...[[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]].map(([x, y]) => Math.hypot(x - lx, y - ly)));
        g.word(`${COLORS.find((c) => c[0] === col)[1]} ${el.dataset.r}`, 'rainbow').catch(() => {});
        try { await g.tween(0.55, (t) => circ.setAttribute('r', (maxR * t).toFixed(1))); } catch (er) { if (er !== 'exit') console.error(er); }
        el.setAttribute('fill', col); circ.remove(); clip.remove(); g.fx('sparkle', p.x, p.y, 6);
      });
      let done;
      const render = () => setTray(`<div class="ar-row"><button data-a="fill" class="${fillMode ? 'on' : ''}" aria-label="tap to fill">${BTN.fill}</button><button data-a="brush" class="${!fillMode ? 'on' : ''}" aria-label="brush">${BTN.brush}</button>
</div>${colorRow()}`, onTray) || actions(fillMode ? ['undo', 'clear', 'save', 'back'] : ['size', 'undo', 'clear', 'save', 'back'], onTray);
      const onTray = (b) => {
        const { a, color: c } = b.dataset;
        if (c) pickColor(c);
        else if (a === 'fill') { fillMode = true; tool = 'marker'; cv.classList.add('off'); audio.sfx('tap'); talk('Tap a space to fill it with color.'); }
        else if (a === 'brush') { fillMode = false; tool = 'marker'; cv.classList.remove('off'); audio.sfx('tap'); talk('Color with the brush. The lines stay on top!'); }
        else if (a === 'size') { size = (size + 1) % 3; audio.sfx('pop'); g.word(SIZES[size][1], 'rainbow').catch(() => {}); }
        else if (a === 'undo') { const f = undo.pop(); if (f) { f(); audio.sfx('whoosh'); } else audio.sfx('gentle'); }
        else if (a === 'clear') { const fills = [...page.g.querySelectorAll('[data-r]')].map((el) => [el, el.getAttribute('fill')]); snap(); const u = undo.pop(); pushUndo(() => { u(); fills.forEach(([el, f]) => el.setAttribute('fill', f)); }); page.g.querySelectorAll('[data-r]').forEach((el) => el.setAttribute('fill', '#fff')); ctx.clearRect(0, 0, cv.width, cv.height); audio.sfx('whoosh'); }
        else if (a === 'save') return save(async (o) => { const img = await svgImage(`<g ${PAGE_STROKE}>${page.g.querySelector('.ar-page').outerHTML}</g>`); o.drawImage(img, 0, 0); o.globalCompositeOperation = 'multiply'; o.drawImage(cv, 0, 0, 640, 480); });
        else if (a === 'back') return done();
        render();
      };
      render();
      const held = g.hold((res) => { done = res; });
      g.instruct('rainbow', `The ${PAGES[id].label.toLowerCase()}! Choose a color, then tap a space to fill it. Or choose the brush to color by hand.`, { ar: 'اختاري لوناً ثم اضغطي على المكان لتلوينه' }).catch(() => {});
      await held;
      noActions(); page.remove('none'); cv.className = 'art-cv hide'; ctx.clearRect(0, 0, cv.width, cv.height); undo.length = 0;
    }

    async function stickerMode() {
      const SCENES = [
        `<rect width="640" height="480" fill="#bfe6ff"/><path d="M0 340 Q320 290 640 340 V480 H0Z" fill="#8ee6a8"/>`,
        `<rect width="640" height="480" fill="#7fd3e8"/><path d="M0 410 Q320 380 640 410 V480 H0Z" fill="#ffe3a8"/><path d="M0 60 Q160 40 320 60 T640 60" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>`,
        `<rect width="640" height="480" fill="#2d2a66"/><circle cx="540" cy="90" r="46" fill="#fff6c2"/><path d="M0 400 Q320 360 640 400 V480 H0Z" fill="#4c8f63"/>`,
      ];
      let scene = 0; const bg = g.sprite(`<g>${SCENES[0]}</g>`, { x: P.x, y: P.y, layer: 'back' });
      const list = []; let sel = null, done;
      const clampP = (sp) => sp.set({ x: Math.max(P.x + 30, Math.min(P.x + P.w - 30, sp.x)), y: Math.max(P.y + 30, Math.min(P.y + P.h - 30, sp.y)) });
      const choose = (sp) => { list.forEach((x) => x.glow(false)); sel = sp; sp?.glow(true); };
      function add(kind, at) {
        const sp = g.sprite(art(kind, {}), { x: at?.x ?? P.x + P.w / 2 + g.rand(-120, 120), y: at?.y ?? P.y + P.h / 2 + g.rand(-80, 80), s: 0.8, pop: true, layer: 'mid' });
        sp.kind = kind; list.push(sp); choose(sp);
        g.draggable(sp, { onStart: () => choose(sp), onDrop: () => { clampP(sp); audio.sfx('stamp'); }, onTap: () => { choose(sp); audio.sfx('pop'); g.word(kind === 'gem' ? 'jewel' : kind, 'rainbow').catch(() => {}); }, bounds: { x0: P.x, x1: P.x + P.w, y0: P.y, y1: P.y + P.h } });
        pushUndo(() => { sp.remove('none'); list.splice(list.indexOf(sp), 1); if (sel === sp) sel = null; });
        audio.sfx('stamp'); g.word(kind === 'gem' ? 'jewel' : kind, 'rainbow').catch(() => {});
      }
      // tap on the paper moves the chosen sticker there (tap alternative to dragging)
      const offTap = g.onStageTap((p) => { if (!sel || p.x < P.x || p.x > P.x + P.w || p.y < P.y || p.y > P.y + P.h) return; const s = sel; s.to({ x: p.x, y: p.y }, 0.35).then(() => clampP(s)).catch(() => {}); audio.sfx('whoosh'); });
      const render = () => setTray(`<div class="ar-row"><button data-a="bigger" aria-label="bigger">${BTN.bigger}</button><button data-a="smaller" aria-label="smaller">${BTN.smaller}</button><button data-a="turn" aria-label="turn">${BTN.turn}</button><button data-a="flip" aria-label="flip">${BTN.flip}</button><button data-a="remove" aria-label="take away">${BTN.remove}</button>
<button data-a="scene" aria-label="change the background">${BTN.scene}</button></div>
        <div class="ar-row">${STICKERS.map((k) => `<button data-k="${k}" aria-label="${k}"><svg viewBox="-80 -80 160 160">${art(k, {})}</svg></button>`).join('')}</div>`, onTray) || actions(['undo', 'save', 'back'], onTray);
      const onTray = (b) => {
        const { a, k } = b.dataset;
        if (k) return add(k);
        if (a === 'scene') { scene = (scene + 1) % SCENES.length; bg.draw(`<g>${SCENES[scene]}</g>`); audio.sfx('magic'); talk(['A sunny meadow!', 'The seaside!', 'A starry night!'][scene]); return; }
        if (a === 'undo') { const f = undo.pop(); if (f) { f(); audio.sfx('whoosh'); } else audio.sfx('gentle'); return; }
        if (a === 'save') return save(async (o) => { const img = await svgImage(SCENES[scene] + list.map((sp) => `<g transform="translate(${sp.x - P.x} ${sp.y - P.y}) rotate(${sp.rot}) scale(${sp.s * sp.flip} ${sp.s})">${art(sp.kind, {})}</g>`).join('')); o.drawImage(img, 0, 0); });
        if (a === 'back') return done();
        const sp = sel || list[list.length - 1];
        if (!sp) { audio.sfx('gentle'); talk('Tap a sticker below to put it on the picture.'); return; }
        const before = { s: sp.s, rot: sp.rot, flip: sp.flip };
        if (a === 'bigger') { sp.to({ s: Math.min(2, sp.s * 1.25) }, 0.2).catch(() => {}); audio.sfx('grow'); g.word('bigger', 'rainbow').catch(() => {}); }
        if (a === 'smaller') { sp.to({ s: Math.max(0.35, sp.s / 1.25) }, 0.2).catch(() => {}); audio.sfx('pop'); g.word('smaller', 'rainbow').catch(() => {}); }
        if (a === 'turn') { sp.to({ rot: sp.rot + 30 }, 0.2).catch(() => {}); audio.sfx('slide'); g.word('turn', 'rainbow').catch(() => {}); }
        if (a === 'flip') { sp.set({ flip: -sp.flip }); audio.sfx('whoosh'); g.word('flip', 'rainbow').catch(() => {}); }
        if (a === 'remove') { sp.remove(); list.splice(list.indexOf(sp), 1); sel = null; audio.sfx('pop'); return; }
        pushUndo(() => sp.set(before));
      };
      undo.length = 0; render();
      const held = g.hold((res) => { done = res; });
      g.instruct('rainbow', 'Make a sticker picture! Tap a sticker to add it. Drag it, or tap it and then tap a new spot. Make it bigger, smaller, or turn it around!', { ar: 'اضغطي على الملصق لإضافته، ثم حرّكيه' }).catch(() => {});
      await held;
      noActions(); offTap(); list.forEach((sp) => sp.remove('none')); bg.remove('none'); undo.length = 0;
    }

    // ====================== studio menu ======================
    for (;;) {
      g.clearTray(); cv.className = 'art-cv hide';
      if (Date.now() >= breakAt) { await g.offerBreak('rainbow', 'You made so much art! Do you want to keep creating, or are you all done?'); breakAt = Date.now() + 240000; }
      const m = await g.menu([
        { id: 'draw', label: 'Draw and paint', art: `<g transform="scale(1.3)">${TOOL_ICON.crayon.replace(/COL/g, '#ff8fc0')}</g>` },
        { id: 'color', label: 'Coloring pages', art: `<g transform="translate(-58 -44) scale(.18)" ${PAGE_STROKE}>${pageMarkup('unicorn')}</g>` },
        { id: 'stickers', label: 'Sticker picture', art: `<g transform="scale(.8)">${art('star', {})}</g>` },
      ], 'Welcome to my art studio! What shall we make today?', 'rainbow');
      if (m === 'draw') await drawMode();
      else if (m === 'color') await colorMode();
      else await stickerMode();
    }
  },
};
