// Magical Playground hub: an animated map of the eight places, the Game Garden shelves,
// the level picker, and the launcher used by stories and the Daily Adventure.
import { el, store } from '../util.js';
import { audio } from '../audio.js';
import { CHARACTERS, drawCharacter, INK, star } from '../art/characters.js';
import { drawProp } from '../art/props.js';
import { drawEnvironment } from '../art/backgrounds.js';
import { icon, renderThumb } from '../engine/player.js';
import { app, home, say, playEpisode, limitReached, restScreenFor } from '../app.js';
import { progress } from '../progress.js';
import { allEpisodes } from '../content/index.js';
import { PLACES, GAMES, AREAS, byId, loadDef, linkFor } from './catalog.js';
import { runGame, art } from './kit.js';
import { openJourney } from './journey.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const O = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
let lastScroll = 0;

// ---------- building art for the map (each ~300 wide, base at y=0) ----------
const awning = (w, c1, c2, y) => Array.from({ length: Math.round(w / 40) }, (_, i) => `<path d="M${-w / 2 + i * 40} ${y} h40 v26 q-20 18 -40 0Z" fill="${i % 2 ? c1 : c2}"/>`).join('');
const BUILD = {
  bakery: () => `<g ${O}><rect x="-130" y="-190" width="260" height="190" rx="14" fill="#ffe3ee"/>${awning(260, '#ff9fc4', '#fff', -196)}
    <rect x="-100" y="-120" width="90" height="70" rx="10" fill="#cfe8ff"/><g transform="translate(-55 -88) scale(.5)">${drawProp('cupcake', {})}</g>
    <rect x="20" y="-130" width="80" height="130" rx="10" fill="#ff9fc4"/><circle cx="84" cy="-62" r="6" fill="#ffd65a"/>
    <g transform="translate(0 -250)"><rect x="-90" y="-34" width="180" height="56" rx="26" fill="#fff"/><g transform="translate(-60 -6) scale(.42)">${drawProp('cupcake', { color: '#c9a7f5' })}</g><g transform="translate(60 -6) scale(.42)">${drawProp('cookie', {})}</g></g></g>`,
  dressup: () => `<g ${O}><rect x="-120" y="-200" width="240" height="200" fill="#efe4ff"/><path d="M-140 -200 L0 -300 L140 -200Z" fill="#c9a7f5"/>
    <g transform="translate(0 -300)" class="flag"><path d="M0 0 V-50 L40 -38 L0 -26" fill="#ff9fc4"/></g>
    <path d="M-40 0 V-80 Q0 -130 40 -80 V0Z" fill="#ff9fc4"/><circle cx="-80" cy="-130" r="32" fill="#cfe8ff"/><circle cx="80" cy="-130" r="32" fill="#cfe8ff"/>
    <g transform="translate(0 -235) scale(.55)">${drawProp('crown', {})}</g>${star(-80, -130, 14, '#ffd65a', 'stroke-width="3"')}${star(80, -130, 14, '#ffd65a', 'stroke-width="3"')}</g>`,
  pets: () => `<g ${O}><rect x="-120" y="-160" width="240" height="160" rx="10" fill="#fff3c4"/><path d="M-150 -150 L0 -260 L150 -150Z" fill="#ffb27a"/>
    <path d="M-35 0 V-70 Q0 -110 35 -70 V0Z" fill="#b07a52"/><circle cx="-80" cy="-90" r="26" fill="#cfe8ff"/><circle cx="80" cy="-90" r="26" fill="#cfe8ff"/>
    <g transform="translate(0 -190)"><ellipse rx="40" ry="26" fill="#fff"/><circle cx="-16" cy="-4" r="7" fill="${INK}" stroke="none"/><circle cx="0" cy="-12" r="7" fill="${INK}" stroke="none"/><circle cx="16" cy="-4" r="7" fill="${INK}" stroke="none"/><ellipse cy="10" rx="13" ry="10" fill="${INK}" stroke="none"/></g></g>`,
  dollhouse: () => `<g ${O}><rect x="-110" y="-250" width="220" height="250" fill="#ffd1e3"/><path d="M-140 -240 L0 -340 L140 -240Z" fill="#ff6fa5"/>
    <path d="M-110 -125 H110" stroke-width="5"/><rect x="-90" y="-225" width="70" height="80" rx="8" fill="#fff6c2"/><rect x="20" y="-225" width="70" height="80" rx="8" fill="#cfe8ff"/>
    <rect x="-90" y="-105" width="70" height="80" rx="8" fill="#d8f6e3"/><path d="M30 0 V-80 Q55 -110 80 -80 V0Z" fill="#c9a7f5"/>
    <g transform="translate(-55 -165) scale(.3)">${drawProp('bed', {})}</g><g transform="translate(55 -178) scale(.35)">${drawProp('lamp', {})}</g><g transform="translate(-55 -60) scale(.4)">${drawProp('toy', {})}</g></g>`,
  art: () => `<g ${O}><rect x="-125" y="-170" width="250" height="170" rx="16" fill="#fff"/>
    ${['#ff5a6e', '#ffa94d', '#ffd65a', '#6fd38a', '#5ab0ff', '#b58cf0'].map((c, i) => `<path d="M${-150 + i * 10} -170 A${150 - i * 10} ${110 - i * 8} 0 0 1 ${150 - i * 10} -170" fill="none" stroke="${c}" stroke-width="12"/>`).join('')}
    <path d="M-30 0 V-80 Q0 -110 30 -80 V0Z" fill="#8cc8ff"/><g transform="translate(-75 -100)"><path d="M-36 0 Q-40 -34 0 -36 Q40 -34 36 0 Q30 16 10 8 Q0 26 -20 18 Q-36 16 -36 0Z" fill="#ffe0b0"/><circle cx="-16" cy="-14" r="7" fill="#ff5a6e"/><circle cx="4" cy="-20" r="7" fill="#5ab0ff"/><circle cx="20" cy="-8" r="7" fill="#ffd65a"/></g>
    <g transform="translate(78 -100) rotate(25)"><rect x="-6" y="-46" width="12" height="70" rx="5" fill="#b07a52"/><path d="M-9 -46 Q0 -70 9 -46Z" fill="#ff6fa5"/></g></g>`,
  dance: () => `<g ${O}><path d="M-140 0 V-150 L0 -260 L140 -150 V0Z" fill="#c9a7f5"/>${[-100, -50, 0, 50, 100].map((x, i) => `<path d="M${x - 25} -150 L${x} -260 L${x + 25} -150Z" fill="${i % 2 ? '#ffd65a' : '#ff9fc4'}" stroke-width="3"/>`).join('')}
    <rect x="-110" y="-120" width="220" height="120" fill="#3b2a6b"/><g class="spot" style="transform-origin:-60px -120px"><path d="M-60 -120 L-100 0 L-20 0Z" fill="#fff6a8" opacity=".5" stroke="none"/></g><g class="spot" style="animation-delay:-2s;transform-origin:60px -120px"><path d="M60 -120 L20 0 L100 0Z" fill="#ffd1e3" opacity=".5" stroke="none"/></g>
    <g transform="translate(-30 -60) scale(.5)">${drawProp('note', {})}</g><g transform="translate(35 -80) scale(.4)" class="twinkle">${drawProp('note', {})}</g></g>`,
  treasure: () => `<g ${O}><ellipse cy="-10" rx="160" ry="40" fill="#ffe7a8"/><path d="M-20 -30 Q-30 -150 10 -230" fill="none" stroke="#b07a52" stroke-width="16"/>
    <g transform="translate(10 -230)" class="sway"><path d="M0 0 Q-70 -20 -110 20 Q-60 0 0 0 Q-40 -60 -60 -100 Q-10 -60 0 0 Q30 -70 80 -80 Q30 -40 0 0 Q70 -20 110 20 Q60 0 0 0Z" fill="#6fd38a"/></g>
    <g transform="translate(70 -40)"><rect x="-50" y="-36" width="100" height="56" rx="8" fill="#b07a52"/><path d="M-50 -36 Q0 -80 50 -36Z" fill="#8a5a3b"/><rect x="-10" y="-30" width="20" height="22" rx="4" fill="#ffd65a"/>${star(0, -70, 12, '#ffd65a', 'stroke-width="3" class="twinkle"')}</g></g>`,
  market: () => `<g ${O}><rect x="-135" y="-180" width="270" height="180" rx="12" fill="#d8f6e3"/>${awning(270, '#6fd38a', '#fff', -186)}
    <rect x="-110" y="-120" width="130" height="80" rx="8" fill="#cfe8ff"/><g transform="translate(-80 -78) scale(.35)">${drawProp('apple', {})}</g><g transform="translate(-30 -80) scale(.35)">${drawProp('carrot', {})}</g>
    <path d="M40 0 V-110 H110 V0" fill="#8cc8ff"/><path d="M75 -110 V0" stroke-width="3"/>
    <g transform="translate(0 -235)"><rect x="-80" y="-30" width="160" height="50" rx="22" fill="#fff"/><g transform="translate(0 -6) scale(.4)">${drawProp('basket', {})}</g></g></g>`,
};
const SHORT = { bakery: "Kitty's Bakery", dressup: 'Dress-Up Studio', pets: 'My Little Pets', dollhouse: "{name}'s Dollhouse", art: 'Art Studio', dance: 'Dance Party', treasure: 'Treasure Hunt', market: 'Supermarket' };
const MAP_POS = { bakery: [210, 360], dressup: [590, 360], pets: [210, 720], dollhouse: [590, 720], art: [210, 1080], dance: [590, 1080], treasure: [210, 1440], market: [590, 1440] };

function mapSVG() {
  const path = 'M210 260 C420 300 400 420 590 380 S420 600 210 650 S420 800 590 780 S400 980 210 1010 S430 1160 590 1140 S400 1340 210 1380 S420 1520 590 1500';
  return `<svg class="pg-map" viewBox="0 30 800 1560" aria-label="Playground map">
    <defs><linearGradient id="pgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".25" stop-color="#e8f7ff"/><stop offset=".3" stop-color="#bff0c4"/><stop offset="1" stop-color="#a8e6b0"/></linearGradient></defs>
    <rect x="-100" y="0" width="1000" height="1700" fill="url(#pgSky)"/>
    ${[0, 1, 2].map((i) => `<g class="drift" style="animation-duration:${60 + i * 20}s;animation-delay:-${i * 25}s"><g transform="translate(${100 + i * 250} ${170 + i * 40}) scale(.7)"><path d="M-80 20 Q-100 20 -96 0 Q-100 -30 -64 -28 Q-56 -62 -14 -54 Q14 -78 46 -48 Q92 -54 88 -16 Q110 6 82 20Z" fill="#fff"/></g></g>`).join('')}
    <path d="${path}" fill="none" stroke="#fff3c4" stroke-width="54" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#ffe7a8" stroke-width="6" stroke-dasharray="2 26" stroke-linecap="round"/>
    ${Array.from({ length: 26 }, (_, i) => { const x = 40 + ((i * 137) % 720), y = 300 + ((i * 251) % 1250); const c = ['#ff9fc4', '#ffd65a', '#c9a7f5', '#fff'][i % 4]; return `<g transform="translate(${x} ${y})"><g class="sway" style="animation-delay:-${i % 5}s"><path d="M0 0 V18" stroke="#4fae6a" stroke-width="4"/><circle cx="-5" cy="-2" r="6" fill="${c}"/><circle cx="5" cy="-2" r="6" fill="${c}"/><circle cy="-8" r="6" fill="${c}"/><circle r="4" fill="#ffd65a"/></g></g>`; }).join('')}
    ${PLACES.map((p) => { const [x, y] = MAP_POS[p.id]; const c = CHARACTERS[p.host]; const side = x < 400 ? -1 : 1;
      return `<g class="place" data-id="${p.id}" role="button" aria-label="${esc(p.title)}" transform="translate(${x} ${y})">
        <ellipse cx="0" cy="6" rx="150" ry="22" fill="#3b2340" opacity=".12"/>
        <g class="bldg">${BUILD[p.id]()}</g>
        <g transform="translate(${side * 128} -4) scale(${0.28 * (c.scale || 0.8) / 0.8})"><g class="rig pose-${c.float ? 'float' : 'idle'}" style="--bd:${(x + y) % 3}s"><g class="bob">${drawCharacter(p.host, { avatar: app.avatar })}</g></g></g>
        </g>`; }).join('')}
    ${PLACES.map((p) => { const [x, y] = MAP_POS[p.id]; // labels drawn last so a tall building below never covers them
      return `<g class="place" data-id="${p.id}" aria-hidden="true" transform="translate(${x} ${y})"><text class="label" y="80" text-anchor="middle">${esc(SHORT[p.id].replace('{name}', app.name))}</text></g>`; }).join('')}
  </svg>`;
}

function gameTile(m) {
  const area = AREAS.find((a) => a.id === m.area) || AREAS[0];
  const c = CHARACTERS[m.host];
  const p = m.thumb?.props?.[0];
  return `<button class="pg-game" data-id="${m.id}"><div class="thumb"><svg viewBox="0 0 400 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="430" fill="${area.color}"/><circle cx="250" cy="170" r="150" fill="#fff" opacity=".38"/>${star(60, 60, 14, '#fff', 'opacity=".75"')}${star(350, 300, 10, '#fff', 'opacity=".75"')}${star(330, 50, 8, '#fff', 'opacity=".75"')}
    ${p ? `<g transform="translate(260 165) scale(${p.kind === 'shape' || p.kind === 'cloud' ? 1.1 : 1.35})"><g class="pinner ${p.anim || 'bob'}">${art(p.kind, p.opts || {})}</g></g>` : ''}
    <g transform="translate(115 ${c.float ? 360 : 415}) scale(${0.5 * (c.scale || 0.8) / 0.8})"><g class="rig pose-${c.float ? 'float' : 'idle'}" style="--bd:${m.id.length % 3}s"><g class="bob">${drawCharacter(m.host, { avatar: app.avatar })}</g></g></g></svg></div>
    ${m.grade === '1' ? '<b class="gr">Grade 1</b>' : ''}<span>${esc(m.title)}</span></button>`;
}

// ---------- hub ----------
export function openPlayground() {
  audio.playTheme('kitty');
  const s = el('div', { class: 'pg' });
  const games = GAMES;
  s.innerHTML = `<div class="pg-top"><button class="roundbtn back" aria-label="Back">${icon('back')}</button><h1>Magical Playground</h1><button class="roundbtn hear" aria-label="Hear it">${icon('speaker')}</button></div>
    <div class="pg-sec"><button class="journey-btn"><svg viewBox="-80 -80 160 160"><g transform="scale(1.2)">${art('map', {})}</g></svg><div><b>Today's Magical Adventure</b><small>A story, a game, and something to make</small></div></button></div>
    ${mapSVG()}
    ${AREAS.map((a) => { const list = games.filter((g) => g.area === a.id); if (!list.length) return '';
      return `<div class="pg-sec"><h2><svg viewBox="-150 -420 300 330">${drawCharacter(a.host, { avatar: app.avatar })}</svg>${esc(a.title)}</h2><div class="pg-games">${list.map(gameTile).join('')}</div></div>`; }).join('')}
    <div style="height:30px"></div>`;
  const root = document.getElementById('app'); root.innerHTML = ''; root.append(s);
  observe(s);
  s.scrollTop = lastScroll;
  s.addEventListener('scroll', () => (lastScroll = s.scrollTop), { passive: true });
  s.querySelector('.back').onclick = () => { lastScroll = 0; home(); };
  s.querySelector('.hear').onclick = () => say('Welcome to the Magical Playground! Tap a place or a game to play.', 'twinkle');
  s.querySelector('.journey-btn').onclick = () => { say("Today's magical adventure!"); openJourney(); };
  s.querySelectorAll('.place').forEach((lbl) => (lbl.onclick = () => {
    const g = s.querySelector(`.place[role="button"][data-id="${lbl.dataset.id}"]`); // a tap on a label acts on its building
    const p = byId(g.dataset.id);
    g.classList.remove('hop'); void g.getBBox(); g.classList.add('hop'); audio.sfx('door');
    const rig = g.querySelector('.rig'); rig.setAttribute('class', 'rig pose-wave');
    say(p.title, p.host);
    setTimeout(() => openPlay(p, { back: openPlayground }), 650);
  }));
  s.querySelectorAll('.pg-game').forEach((b) => (b.onclick = () => { const m = byId(b.dataset.id); say(m.title, m.host); openPlay(m, { back: openPlayground }); }));
  if (!store.get('pg:welcomed')) { store.set('pg:welcomed', 1); say('Welcome to the Magical Playground, {name}! Tap a place to go inside.', 'twinkle'); }
}

function observe(scope) {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '60px' });
  scope.querySelectorAll('.thumb, .pg-map .place').forEach((t) => io.observe(t));
}

// ---------- launcher ----------
// openPlay(meta, { back, fromStory: episodeId, index }) — level picker (when there is a choice) then the game.
export async function openPlay(meta, opts = {}) {
  if (limitReached()) return restScreenFor(opts.back);
  const back = opts.back || openPlayground;
  let def;
  try { def = await loadDef(meta); } catch (e) { console.error(e); say('This game is still being made. Let us play another one!'); return; }
  const storyEp = meta.story?.[0] && allEpisodes().find((e) => e.id === (opts.fromStory || meta.story[0]));
  const launch = (index, custom) => runGame(meta, def, {
    index, custom, onExit: back, fromStory: opts.fromStory, storyId: storyEp?.id,
    onComplete: opts.onComplete,
    onStory: storyEp ? () => playEpisode(storyEp, { back }) : null,
  });
  if (opts.custom) return launch(0, opts.custom);
  const levels = def.levels || [{ name: meta.title }];
  if (opts.fromStory) { const i = levels.findIndex((l) => l.story === opts.fromStory); if (i >= 0) return launch(i); }
  if (opts.index != null) return launch(opts.index);
  if (levels.length <= 1) return launch(0);
  const startAt = app.settings.level === '1' ? Math.min(levels.length - 1, levels.findIndex((l) => l.grade === '1') >= 0 ? levels.findIndex((l) => l.grade === '1') : 0) : 0;
  const rec = progress.recommendedLevel(meta.id, levels.length, startAt);
  levelPicker(meta, def, levels, rec, launch, back);
}

function levelPicker(meta, def, levels, rec, launch, back) {
  const done = progress.levelsDone(meta.id);
  const box = el('div', { class: 'levels' });
  box.innerHTML = `<div class="lv-head"><button class="roundbtn back" aria-label="Back">${icon('back')}</button><h1>${esc(meta.title)}</h1><button class="roundbtn hear" aria-label="Hear it">${icon('speaker')}</button></div>
    <div class="lv-hero">${renderThumb({ thumb: meta.thumb }, app.avatar, true)}</div>
    <div class="lv-grid">${levels.map((l, i) => `<button class="lv ${i === rec ? 'rec' : ''}" data-i="${i}" aria-label="${esc(l.name)}">${done.has(i) ? `<span class="done">${icon('star')}</span>` : ''}
      <svg viewBox="-80 -80 160 160">${def.levelArt ? def.levelArt(l, i) : `<text y="28" text-anchor="middle" font-size="80" font-weight="800" fill="${INK}" font-family="Baloo 2">${i + 1}</text>`}</svg><span>${esc(l.name)}</span></button>`).join('')}</div>`;
  document.getElementById('app').innerHTML = ''; document.getElementById('app').append(box);
  const intro = () => say(`${meta.title}! Pick a game. The sparkly one is a good one to try next!`, meta.host);
  intro();
  box.querySelector('.back').onclick = () => { audio.stopSpeech(); back(); };
  box.querySelector('.hear').onclick = intro;
  box.querySelectorAll('.lv').forEach((b) => (b.onclick = () => { audio.stopSpeech(); audio.sfx('magic'); launch(+b.dataset.i); }));
}

// Story -> game: show a "play in the story world" offer. Returns markup + wiring for the episode sheet / end screen.
export function storyPlayButton(ep) { return ep && linkMeta(ep) ? `<button class="story-play" aria-label="Play in the story world"><div class="sp-thumb">${renderThumb({ thumb: linkMeta(ep).thumb }, app.avatar)}</div><b>Play: ${esc(linkMeta(ep).title)}</b></button>` : ''; }
export function linkMeta(ep) { return ep ? linkFor(ep.id, ep) : null; }
export function openStoryGame(ep, back) { const m = linkMeta(ep); if (m) openPlay(m, { back, fromStory: ep.id }); }
