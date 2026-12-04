// [child]'s Dollhouse (free play; story link: Sparky Learns to Share).
// A cut-away house with six rooms. Drag little friends and furniture (or tap one, then tap where it
// should go). Tap things to use them: lamp, tap, oven, fridge, door, curtains, TV, radio, toys, piano,
// and water the garden flowers. Paint wallpaper, switch day and night, zoom into a room.
// Everything stays on this device ('pg:dollhouse'). Nothing is scored.
import { css } from '../kit.js';
import { store } from '../../util.js';
import { audio } from '../../audio.js';
import { app } from '../../app.js';
import { INK, star, drawCharacter, CHARACTERS } from '../../art/characters.js';
import { ROOMS, WALLS, FURN, DRAWER, DEFAULT_LAYOUT, HOTSPOTS, drawHouse } from '../art/house.js';

const KEY = 'pg:dollhouse';
const DOLLS = [
  ['bella', 0.3, 'Bella'], ['lulu', 0.34, 'Lulu'], ['bunny', 0.3, 'Bunny Boo'], ['sparky', 0.36, 'Sparky'], ['avatar', 0.3, '{name}'],
];
const START = { bella: [740, 296], lulu: [420, 530], bunny: [700, 764], sparky: [560, 900], avatar: [460, 764] };
const ROOM_ORDER = ['bedroom', 'playroom', 'bathroom', 'kitchen', 'living', 'garden'];
const CHALLENGES = [
  { ask: 'Can you put someone to bed?', test: (s) => s.dolls.some((d) => d.on && d.on.k === 'bed'), yes: 'Night night! Sweet dreams.' },
  { ask: 'Can you take Lulu to the bathroom?', test: (s) => roomOf(s.doll('lulu')) === 'bathroom', yes: 'Lulu is in the bathroom. Time to wash paws!' },
  { ask: 'Can you turn on the lamp?', test: (s) => s.items.some((i) => i.k === 'lamp' && i.on), yes: 'The lamp is on. Now we can see!' },
  { ask: 'Can you help Sparky share the swing? Put a friend on the swing.', test: (s) => s.dolls.some((d) => d.on && d.on.k === 'swing'), yes: 'Taking turns on the swing. That is sharing!' },
  { ask: 'Can you put Bunny Boo in the kitchen?', test: (s) => roomOf(s.doll('bunny')) === 'kitchen', yes: 'Bunny Boo is in the kitchen. Carrots for lunch!' },
  { ask: 'Can you water the flowers?', test: (s) => s.items.some((i) => i.k === 'flowers' && i.st >= 2), yes: 'Look how the flowers grow!' },
  { ask: 'Can you put Bella on the sofa?', test: (s) => { const d = s.doll('bella'); return d.on && d.on.k === 'sofa'; }, yes: 'Bella is on the sofa. Comfy!' },
];
function roomOf(d) { return d ? nearestRoom(d.x, d.y - 20) : null; }
function nearestRoom(x, y) {
  let best = null, bd = 1e9;
  for (const [id, r] of Object.entries(ROOMS)) {
    const dx = x < r.x0 ? r.x0 - x : x > r.x1 ? x - r.x1 : 0, dy = y < r.y0 ? r.y0 - y : y > r.y1 ? y - r.y1 : 0;
    const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = id; }
  }
  return best;
}
const floorOf = (id) => (id === 'garden' ? 905 : ROOMS[id].y1);
const clampX = (id, x, half = 40) => Math.max(ROOMS[id].x0 + half, Math.min(ROOMS[id].x1 - half, x));

css('dollhouse', `
.game[data-game="dollhouse"] .g-tray { flex-direction: column; flex-wrap: nowrap; align-items: stretch; min-width: 0; gap: 6px; padding-top: 6px; }
.dh-row { display: flex; gap: 8px; overflow-x: auto; width: 100%; min-width: 0; padding: 4px 4px 6px; scrollbar-width: none; }
.dh-row::-webkit-scrollbar { display: none; }
.dh-row.tabs { gap: 6px; justify-content: safe center; } .dh-row.tabs button { width: 48px; height: 48px; border-radius: 16px; border-width: 3px; box-shadow: 0 3px 0 var(--ink); padding: 2px; }
.dh-row button { flex: none; } .dh-row button.sw { width: 52px; height: 52px; border-radius: 50%; margin-top: 4px; }
.dh-room .wing-l, .dh-room .wing-r { animation-duration: 1.4s; }
.dh-furn .sway { animation: swayP 2.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
.dh-furn .rise { animation: dhRise 2s linear infinite; transform-box: fill-box; }
@keyframes dhRise { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(10px, -40px); opacity: 0; } }
.dh-furn .glow-pulse { animation: dhGlow 1.2s ease-in-out infinite alternate; }
@keyframes dhGlow { from { opacity: .3; } to { opacity: .8; } }
.dh-furn .swing-seat.go { animation: dhSwing 2.2s ease-in-out infinite alternate; }
@keyframes dhSwing { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
.dh-sel > .pin-enter { filter: drop-shadow(0 0 6px #ffd65a) drop-shadow(0 0 3px #fff); }
.dh-doll.lying .bob { animation: none; }
@media (max-height: 520px) and (orientation: landscape) {
  .game[data-game="dollhouse"] .g-tray { flex-direction: row !important; align-items: center; padding-top: 4px; }
  .game[data-game="dollhouse"] .dh-row { flex: 1 1 0; width: auto; padding: 2px; gap: 5px; }
  .game[data-game="dollhouse"] .dh-row button { width: 44px; height: 44px; margin-top: 0; }
}
`);

export default {
  levels: [{ name: 'The dollhouse' }],
  async play(g) {
    const saved = store.get(KEY, null);
    const S = {
      walls: { ...(saved?.walls || {}) }, night: !!saved?.night, curtains: saved?.curtains ?? true,
      items: [], dolls: [], doll: (id) => S.dolls.find((d) => d.id === id),
    };
    let tab = 'furn', paint = null, selected = null, zoom = null, actions = 0, challenge = null, radio = null, saveT = 0;

    const drawBg = () => g.setBg(`<rect x="-600" y="-400" width="2400" height="1800" fill="${S.night ? '#2d2a66' : '#bfe6ff'}"/>
      ${S.night ? [[300, -120], [480, -160], [860, -130], [1000, -60], [180, 20]].map(([x, y]) => star(x, y, 10, '#fff6a8', 'stroke="none"')).join('') + '<circle cx="980" cy="-150" r="40" fill="#fff6c2"/>' : '<circle cx="980" cy="-150" r="56" fill="#ffd65a"/>'}
      ${drawHouse(S.walls, S.night, { curtains: S.curtains })}
      ${S.night ? '<rect x="-600" y="-400" width="2400" height="1800" fill="#1a1850" opacity=".28" pointer-events="none"/>' : ''}`);
    drawBg();
    const talk = (text, who = 'bella') => { audio.stopSpeech(); g.say(who, text).catch(() => {}); };
    const nameOf = (id) => DOLLS.find((d) => d[0] === id)[2].replace('{name}', g.name || 'you');

    // ---------- furniture ----------
    const hit = (r) => `<rect x="${-Math.max(60, r)}" y="${-Math.max(120, r * 2)}" width="${Math.max(120, r * 2)}" height="${Math.max(120, r * 2)}" fill="#fff" opacity="0"/>`;
    const furnMarkup = (it) => `<g class="dh-furn">${hit(FURN[it.k].r)}${FURN[it.k].draw(it.k === 'flowers' ? it.st : it.on)}</g>`;
    function addItem(k, x, y, o = {}) {
      const it = { k, x, y, on: !!o.on, st: o.st || 0 };
      it.sp = g.sprite(furnMarkup(it), { x, y, layer: 'mid', r: FURN[k].r, pop: !!o.pop });
      if (k === 'rug') it.sp.front('back');
      g.draggable(it.sp, { onStart: () => select(null), onDrop: () => dropItem(it, it.sp.x, it.sp.y), onTap: () => useItem(it) });
      S.items.push(it); return it;
    }
    const redraw = (it) => it.sp.draw(furnMarkup(it));
    function placeItem(it, x, y) {
      const f = FURN[it.k]; const room = nearestRoom(x, y - 30);
      if (it.k === 'picture') { const r = ROOMS[room === 'garden' ? 'living' : room]; return { x: clampX(room === 'garden' ? 'living' : room, x, 50), y: Math.max(r.y0 + 120, Math.min(r.y1 - 50, y)) }; }
      const table = S.items.find((t) => t !== it && t.k === 'table' && Math.abs(t.x - x) < 70 && Math.abs(t.y - 54 - y) < 60);
      if (table && f.r <= 70 && !['bed', 'sofa', 'bath', 'swing', 'fridge'].includes(it.k)) return { x: table.x, y: table.y - 54 };
      return { x: clampX(room, x, Math.min(80, f.r)), y: floorOf(room) };
    }
    async function dropItem(it, x, y) {
      const p = placeItem(it, x, y); audio.sfx('slide');
      await it.sp.to({ x: p.x, y: p.y }, 0.25).catch(() => {});
      it.x = p.x; it.y = p.y; resettle(); acted(); save();
      g.word(FURN[it.k].name, 'bella').catch(() => {});
    }
    async function useItem(it) {
      const f = FURN[it.k];
      if (paint) return paintRoom(nearestRoom(it.x, it.y - 30), it.x, it.y - 60);
      if (selected && selected !== it) { /* tapping furniture while a friend is chosen: move friend onto it */ const d = selected; select(null); return moveDoll(d, it.x, it.y - 10); }
      if (f.toggle) {
        it.on = !it.on; redraw(it); audio.sfx(f.sfx || 'click');
        if (it.k === 'radio') { radio?.stop(); radio = null; if (it.on) { S.items.forEach((o) => { if (o !== it && o.k === 'radio' && o.on) { o.on = false; redraw(o); } }); radio = audio.groove('gentle'); } }
        if (it.k === 'tv' && it.on) audio.sfx('boing');
        if (it.k === 'bath' && it.on) g.fx('sparkle', it.x, it.y - 80, 8);
        if (it.k === 'lamp') g.fx('sparkle', it.x, it.y - 100, 6);
        talk(`${f.name}. ${it.on ? f.on : f.off}`);
        S.dolls.filter((d) => d.on?.item === it).forEach(() => {});
      } else if (f.grow) {
        await water(it);
      } else if (f.play) {
        talk('Piano! Plink, plink.'); for (const [i, n] of ['C5', 'E5', 'G5', 'E5', 'C6'].entries()) setTimeout(() => audio.tone(n, 'piano', 0.4, 0.3), i * 260);
        g.fx('stars', it.x, it.y - 110, 6);
      } else if (f.bounce) {
        audio.sfx('boing'); talk('Ball! Bounce, bounce!');
        await it.sp.to({ y: it.y - 90 }, 0.3).catch(() => {}); await it.sp.to({ y: it.y }, 0.3).catch(() => {});
        await it.sp.to({ y: it.y - 40 }, 0.2).catch(() => {}); await it.sp.to({ y: it.y }, 0.2).catch(() => {});
      } else {
        audio.sfx(f.sfx || 'pop'); g.word(f.name, 'bella').catch(() => {});
        it.sp.set({ s: 1.12 }); it.sp.to({ s: 1 }, 0.3).catch(() => {});
      }
      acted(); save();
    }
    async function water(it) {
      const can = g.sprite(`<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-30 -20 H30 V30 H-30Z" fill="#8cc8ff"/><path d="M30 -10 L70 -36" stroke-width="9"/><path d="M-30 -10 Q-56 6 -30 22" fill="none"/></g>`, { x: it.x - 70, y: it.y - 140, layer: 'front' });
      audio.sfx('splash');
      await can.to({ rot: 30 }, 0.3).catch(() => {});
      const drops = g.sprite(`<g fill="#5ab0ff">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${i * 12 - 20}" cy="${(i % 2) * 14}" r="5"/>`).join('')}</g>`, { x: it.x, y: it.y - 70, layer: 'front' });
      await drops.to({ y: it.y - 20 }, 0.5).catch(() => {});
      drops.remove('none'); can.remove();
      if (it.st < 3) { it.st++; audio.sfx('grow'); g.fx('sparkle', it.x, it.y - 50, 8); }
      redraw(it);
      talk(it.st >= 3 ? 'Flowers! Pink, yellow, purple and red. Water helps them grow.' : 'Water for the flowers. Look, they are growing!');
    }

    // ---------- friends ----------
    const dollMarkup = (id) => { const c = CHARACTERS[id]; const h = c.h || 360; return `<g class="rig pose-idle dh-doll"><rect x="-190" y="${-h - 20}" width="380" height="${h + 40}" fill="#fff" opacity="0"/><g class="bob">${drawCharacter(id, { avatar: app.avatar })}</g></g>`; };
    function addDoll(id, x, y, s) {
      const d = { id, x, y, s, on: null };
      d.sp = g.sprite(dollMarkup(id), { x, y, s, layer: 'actors', r: 70 });
      d.rig = d.sp.g.querySelector('.rig');
      g.draggable(d.sp, {
        onStart: () => { select(null); stand(d); d.sp.front('ui'); audio.sfx('whoosh'); },
        onDrop: () => { d.sp.front('actors'); settle(d, d.sp.x, d.sp.y); },
        onTap: () => { if (selected === d) { select(null); return; } select(d); d.pose('jump', 0.6); audio.sfx('giggle'); talk(`${nameOf(id)}! Where should ${id === 'avatar' ? 'you' : nameOf(id)} go? Tap a place.`); },
      });
      d.pose = (p, sec) => { d.rig.setAttribute('class', `rig pose-${p} dh-doll${d.lying ? ' lying' : ''}`); if (sec) setTimeout(() => { if (!g.clock.cancelled && !d.on) d.rig.setAttribute('class', 'rig pose-idle dh-doll'); }, sec * 1000); };
      S.dolls.push(d); return d;
    }
    function stand(d) { d.on = null; d.lying = false; d.sp.set({ rot: 0 }); d.pose('idle'); d.sp.g.querySelector('.swing-seat'); }
    function seatNear(x, y) {
      return S.items.find((it) => FURN[it.k].seat && Math.abs(it.x - x) < Math.max(70, FURN[it.k].r) && y > it.y - 180 && y < it.y + 50 && !S.dolls.some((o) => o.on?.item === it && (it.k === 'bed' ? 0 : 1) && it.k !== 'sofa'));
    }
    function sitOn(d, it) {
      const f = FURN[it.k]; d.on = { k: it.k, item: it };
      if (f.act === 'sleep') { d.lying = true; d.sp.set({ x: it.x + 46, y: it.y - 44, rot: -90, flip: 1 }); d.pose('sleep'); audio.sfx('yawn'); talk(`${nameOf(d.id)} is in bed. Shh, sleeping!`); }
      else if (f.act === 'swing') { d.sp.set({ x: it.x, y: it.y - 50, rot: 0 }); d.pose('cheer'); it.sp.g.querySelector('.swing-seat')?.classList.add('go'); audio.sfx('whoosh'); talk(`${nameOf(d.id)} is on the swing. Wheee!`); }
      else if (f.act === 'bath') { d.sp.set({ x: it.x - 10, y: it.y - 26, rot: 0 }); d.pose('idle'); audio.sfx('splash'); talk(`${nameOf(d.id)} is in the bath. Splish splash!`); }
      else { const n = S.dolls.filter((o) => o.on?.item === it && o !== d).length; d.sp.set({ x: it.x + (it.k === 'sofa' ? (n ? 40 : -36) : 0), y: it.y + f.seat + 4, rot: 0 }); d.pose('nod'); audio.sfx('pop'); talk(`${nameOf(d.id)} is sitting on the ${f.name}.`); }
      d.x = d.sp.x; d.y = d.sp.y;
    }
    function settle(d, x, y, quiet) {
      const it = seatNear(x, y);
      if (it) { sitOn(d, it); }
      else {
        const room = nearestRoom(x, y - 30); const nx = clampX(room, x, 36), ny = floorOf(room);
        d.sp.to({ x: nx, y: ny }, 0.25).catch(() => {}); d.x = nx; d.y = ny; stand(d);
        if (!quiet) talk(`${nameOf(d.id)} is in the ${ROOMS[room].name}.`);
      }
      resettle(); acted(); save();
    }
    function resettle() { S.items.filter((i) => i.k === 'swing').forEach((sw) => sw.sp.g.querySelector('.swing-seat')?.classList.toggle('go', S.dolls.some((d) => d.on?.item === sw))); }
    async function moveDoll(d, x, y) {
      stand(d); const room = nearestRoom(x, y - 30); const tx = clampX(room, x, 36), ty = floorOf(room);
      d.sp.flip = tx >= d.sp.x ? 1 : -1; d.pose('walk'); audio.sfx('step');
      const dist = Math.hypot(tx - d.sp.x, ty - d.sp.y); const hop = Math.abs(ty - d.sp.y) > 40;
      const x0 = d.sp.x, y0 = d.sp.y;
      await g.tween(Math.min(2.2, 0.5 + dist / 400), (t) => { d.sp.set({ x: x0 + (tx - x0) * t, y: y0 + (ty - y0) * t - (hop ? Math.sin(t * Math.PI) * 60 : 0) }); }).catch(() => {});
      d.sp.flip = 1; d.sp.place();
      settle(d, x, y);
    }
    function select(d) {
      if (selected) selected.sp.g.classList.remove('dh-sel');
      selected = d; if (d) d.sp.g.classList.add('dh-sel');
    }

    // ---------- build ----------
    (saved?.items?.length ? saved.items : DEFAULT_LAYOUT.map(([k, x, y]) => ({ k, x, y }))).forEach((i) => FURN[i.k] && addItem(i.k, i.x, i.y, i));
    for (const [id, s] of DOLLS) { const p = saved?.dolls?.find((x) => x.id === id) || { x: START[id][0], y: START[id][1] }; const d = addDoll(id, p.x, p.y, s); if (saved) settle(d, p.x, p.y, true); }
    resettle();

    function save() { clearTimeout(saveT); saveT = setTimeout(() => store.set(KEY, { walls: S.walls, night: S.night, curtains: S.curtains, items: S.items.map(({ k, x, y, on, st }) => ({ k, x, y, on, st })), dolls: S.dolls.map(({ id, x, y }) => ({ id, x, y })) }), 400); }
    g.cleanups.push(() => { radio?.stop(); clearTimeout(saveT); });

    // stage taps: paint a room, open curtains, or walk the chosen friend there
    g.onStageTap((p) => {
      if (g.svg.closest('.game')?.querySelector('.g-menu')) return;
      const room = nearestRoom(p.x, p.y);
      if (paint) return paintRoom(room, p.x, p.y);
      const win = HOTSPOTS.curtains.find(([x, y]) => Math.hypot(p.x - x, p.y - y) < 70);
      if (win && !selected) { S.curtains = !S.curtains; drawBg(); audio.sfx('slide'); talk(S.curtains ? 'Open the curtains. Hello, sunshine!' : 'Close the curtains.'); save(); return; }
      if (selected) { const d = selected; select(null); moveDoll(d, p.x, p.y); return; }
      if (room) g.word(ROOMS[room].name, 'bella').catch(() => {});
    });

    function paintRoom(room, x, y) {
      if (!room || room === 'garden') { talk('The garden has no wallpaper. Tap a room inside the house.'); return; }
      S.walls[room] = paint; drawBg(); audio.sfx('magic'); g.fx('sparkle', x, y, 12); talk(`New wallpaper for the ${ROOMS[room].name}!`); acted(); save();
    }
    // ---------- zoom ----------
    function applyZoom() {
      if (!zoom) return;
      const r = ROOMS[zoom], pad = 40, w = r.x1 - r.x0 + pad * 2, h = r.y1 - r.y0 + pad * 2 + (zoom === 'garden' ? 0 : 60);
      g.svg.setAttribute('viewBox', `${r.x0 - pad} ${r.y0 - pad - (zoom === 'garden' ? 60 : 40)} ${w} ${h}`);
    }
    function setZoom(id) {
      zoom = id; if (id) { applyZoom(); talk(`The ${ROOMS[id].name}.`); } else { g.fit(); talk('The whole house!'); }
      audio.sfx('whoosh');
    }
    const onResize = () => applyZoom(); window.addEventListener('resize', onResize); g.cleanups.push(() => window.removeEventListener('resize', onResize));

    // ---------- tray ----------
    const TABS = [['furn', 'Furniture'], ['walls', 'Wallpaper'], ['rooms', 'Rooms'], ['sky', 'Day and night'], ['tidy', 'Tidy up']];
    const tabIcon = (id) => `<svg viewBox="-60 -60 120 120">${{
      furn: `<g transform="translate(0 40) scale(.6)">${FURN.sofa.draw()}</g>`,
      walls: `<g stroke="${INK}" stroke-width="5"><rect x="-34" y="-40" width="56" height="30" rx="8" fill="#ff9fc4"/><path d="M22 -26 H34 V0 H0 V36" fill="none"/><rect x="-8" y="30" width="16" height="26" rx="4" fill="#c98d5e"/></g>`,
      rooms: `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-44 -6 L0 -44 L44 -6Z" fill="#ff7aa8"/><rect x="-36" y="-6" width="72" height="54" fill="#fff6ea"/><path d="M0 -6 V48 M-36 20 H36"/></g>`,
      sky: S.night ? `<path d="M10 -40 A40 40 0 1 0 40 20 A32 32 0 1 1 10 -40Z" fill="#fff6c2" stroke="${INK}" stroke-width="5"/>` : `<g stroke="${INK}" stroke-width="5"><circle r="26" fill="#ffd65a"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -36 V-48" transform="rotate(${a})"/>`).join('')}</g>`,
      tidy: `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-40" y="-10" width="80" height="50" rx="8" fill="#5ab0ff"/><path d="M-44 -10 H44"/>${star(0, -30, 18, '#ffd65a', 'stroke-width="4"')}</g>`,
    }[id]}</svg>`;
    function itemsFor() {
      if (tab === 'furn') return DRAWER.map((k) => `<button data-add="${k}" aria-label="${FURN[k].name}"><svg viewBox="-95 -185 190 190">${FURN[k].draw(k === 'flowers' ? 3 : false)}</svg></button>`).join('');
      if (tab === 'walls') return WALLS.map((c) => `<button class="sw ${paint === c ? 'on' : ''}" data-paint="${c}" aria-label="wallpaper" style="background:${c}"></button>`).join('');
      if (tab === 'rooms') return `<button class="wide ${!zoom ? 'on' : ''}" data-zoom="">Whole house</button>` + ROOM_ORDER.map((id) => `<button class="wide ${zoom === id ? 'on' : ''}" data-zoom="${id}">${ROOMS[id].name}</button>`).join('');
      return '';
    }
    const renderTray = () => { g.tray(`<div class="dh-row tabs">${TABS.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}" aria-label="${label}">${tabIcon(id)}</button>`).join('')}</div><div class="dh-row items">${itemsFor()}</div>`, onTray); applyZoom(); };
    const onTray = (b) => {
      const { tab: t, add, paint: pc, zoom: z } = b.dataset;
      if (t === 'sky') return toggleNight();
      if (t === 'tidy') return tidy();
      if (t) { tab = t; if (t !== 'walls') paint = null; audio.sfx('tap'); renderTray(); talk({ furn: 'Furniture! Tap one to add it to the house.', walls: 'Wallpaper! Choose a color, then tap a room.', rooms: 'Which room shall we look at?' }[t]); return; }
      if (add) {
        const r = ROOMS[zoom || (add === 'flowers' || add === 'swing' ? 'garden' : 'living')];
        const it = addItem(add, (r.x0 + r.x1) / 2 + g.rand(-40, 40), floorOf(zoom || (add === 'flowers' || add === 'swing' ? 'garden' : 'living')), { pop: true });
        const p = placeItem(it, it.x, add === 'picture' ? r.y0 + 120 : it.y); it.sp.set(p); it.x = p.x; it.y = p.y;
        audio.sfx('pop'); g.fx('sparkle', it.x, it.y - 60, 8); talk(`A ${FURN[add].name}! Drag it where you like.`); acted(); save(); return;
      }
      if (pc) { paint = paint === pc ? null : pc; audio.sfx('tap'); renderTray(); if (paint && zoom && zoom !== 'garden') { S.walls[zoom] = paint; drawBg(); audio.sfx('magic'); talk(`New wallpaper for the ${ROOMS[zoom].name}!`); save(); } else if (paint) talk('Now tap a room to paint it.'); return; }
      if (z !== undefined) { setZoom(z || null); renderTray(); }
    };
    function toggleNight() {
      S.night = !S.night; drawBg(); renderTray(); audio.sfx(S.night ? 'twinkle' : 'tweet');
      if (S.night) { S.items.filter((i) => i.k === 'lamp').forEach((i) => { i.on = true; redraw(i); }); talk('Night time! The moon and stars are out. Can you put everyone to bed?'); }
      else { S.dolls.filter((d) => d.on?.k === 'bed').forEach((d) => { stand(d); settle(d, d.x - 80, d.y + 60, true); d.pose('cheer', 1.2); }); talk('Good morning! The sun is up. Time to wake up!'); }
      save();
    }
    function tidy() {
      audio.sfx('magic'); g.fx('sparkle', 600, 400, 24);
      S.items.splice(0).forEach((i) => i.sp.remove('none')); radio?.stop(); radio = null;
      DEFAULT_LAYOUT.forEach(([k, x, y]) => addItem(k, x, y));
      S.dolls.forEach((d) => { stand(d); d.sp.set({ x: START[d.id][0], y: START[d.id][1] }); d.x = START[d.id][0]; d.y = START[d.id][1]; });
      resettle(); talk('All tidy! Everything is back in its place.'); save();
    }

    // light, optional challenges every few actions
    function acted() {
      actions++;
      if (challenge && challenge.test(S)) { const c = challenge; challenge = null; setTimeout(() => { if (g.clock.cancelled) return; audio.sfx('correct'); g.fx('confetti', 600, 300); talk(`You did it! ${c.yes}`); }, 1600); }
      else if (!challenge && actions % 7 === 6) { challenge = g.pick(CHALLENGES.filter((c) => !c.test(S))); if (challenge) setTimeout(() => { if (!g.clock.cancelled && challenge) { g.current = { who: 'bella', text: challenge.ask }; talk(challenge.ask); } }, 1800); }
    }

    renderTray();
    await g.instruct('bella', 'Welcome to our dollhouse! Sparky is visiting today, and we are sharing all our toys. Drag a friend to any room, or tap a friend and then tap a place. Tap things to use them!',
      { ar: 'حرّكي الأصدقاء إلى الغرف، واضغطي على الأشياء لتجربتها' });
    for (;;) { await g.wait(240); await g.offerBreak('bella', 'We played so nicely in the dollhouse! Do you want to keep playing, or are you all done?'); renderTray(); }
  },
};
