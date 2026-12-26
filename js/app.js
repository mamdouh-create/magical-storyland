// App shell: start, home library, shelves, playback flow, end screens and parent gate.
import { $, el, store, sha256, fill, sleep } from './util.js';
import { audio } from './audio.js';
import { CHARACTERS, drawCharacter, DEFAULT_AVATAR } from './art/characters.js';
import { drawEnvironment } from './art/backgrounds.js';
import { drawProp } from './art/props.js';
import { Player, renderThumb, icon } from './engine/player.js';
import { allEpisodes, SERIES } from './content/index.js';
import { progress } from './progress.js';
import { openCastle, openAvatarMaker, addSouvenir } from './castle.js';
import { openParent } from './parent.js';
import { openPlayground, storyPlayButton, openStoryGame } from './play/playground.js';
import { openVideos, hasVideos } from './videos.js';
import { openJourney } from './play/journey.js';

export const DEFAULT_SETTINGS = { level: 'auto', mode: 'interactive', subtitles: true, arabic: false, rate: 1, music: 0.55, voice: 1, sfx: 0.7, motion: 'full', dailyLimit: 0, series: SERIES.map((s) => s.id), theme: 'auto', voiceStyle: 'clear', journey: 'standard', playground: true, master: 1, videos: true };
export const app = {
  get settings() { return { ...DEFAULT_SETTINGS, ...store.get('settings', {}) }; },
  saveSettings(s) { store.set('settings', { ...this.settings, ...s }); this.applySettings(); },
  get profile() { return store.get('profile', null); },
  get name() { return this.profile?.name || 'friend'; },
  get avatar() { return store.get('avatar', DEFAULT_AVATAR); },
  episodes() { const s = this.settings; return allEpisodes().filter((e) => s.series.includes(e.series)); },
  applySettings() {
    const s = this.settings;
    audio.applySettings({ music: s.music, voice: s.voice, sfx: s.sfx, rate: s.rate, voiceStyle: s.voiceStyle, master: s.master ?? 1 });
    document.body.classList.toggle('calm-motion', s.motion === 'gentle');
    if (s.theme !== 'auto') document.documentElement.dataset.theme = s.theme; else delete document.documentElement.dataset.theme;
  },
  bonusSeconds: 0,
};
const root = () => $('#app');
const T = (s) => fill(s, { name: app.name });

export function toast(msg) { const t = el('div', { class: 'toast' }, msg); document.body.append(t); setTimeout(() => t.remove(), 2400); }
export function say(text, who = 'lulu') { audio.stopSpeech(); return audio.speak(T(text), (CHARACTERS[who] || CHARACTERS.lulu).voice, {}); }

// ---------- PIN gate ----------
export async function checkPin(pin) { const p = app.profile; return p && (await sha256(p.salt + pin)) === p.pinHash; }
export function pinGate(title = 'Grown-ups only') {
  return new Promise((resolve) => {
    let v = '';
    const box = el('div', { class: 'pinpad', role: 'dialog', 'aria-label': title });
    box.innerHTML = `<div class="pinbox"><h3 style="margin:0">${title}</h3><p class="pmute" style="margin:6px 0 0">Enter the parent PIN</p><div class="pindots">${'<i></i>'.repeat(4)}</div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '✕', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div></div>`;
    const dots = () => box.querySelectorAll('.pindots i').forEach((d, i) => d.classList.toggle('f', i < v.length));
    box.addEventListener('click', async (e) => {
      const k = e.target.closest('button')?.dataset.k; if (k == null) { if (e.target === box) { box.remove(); resolve(false); } return; }
      if (k === '✕') { box.remove(); return resolve(false); }
      if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k;
      dots();
      if (v.length === 4) {
        if (await checkPin(v)) { box.remove(); resolve(true); }
        else { box.querySelector('.pinbox').animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 300 }); v = ''; setTimeout(dots, 300); }
      }
    });
    document.body.append(box);
  });
}

// ---------- first-run setup (parent) ----------
function setup() {
  const s = el('div', { class: 'setup parent' });
  s.innerHTML = `<div class="pcard"><h2 style="font-size:22px">Welcome, grown-up 👋</h2>
    <p class="pmute">Set up this device for your child. Everything stays on this device unless you export it. No account, ads or tracking.</p>
    <div class="field"><label for="cn">Child's first name or nickname</label><input id="cn" type="text" maxlength="20" autocomplete="off" placeholder="First name"></div>
    <div class="field"><label for="p1">Create a 4-digit parent PIN</label><input id="p1" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*"></div>
    <div class="field"><label for="p2">Repeat the PIN</label><input id="p2" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*"></div>
    <div class="field"><label for="lv">Learning level</label><select id="lv"><option value="auto">Automatic: start with Kindergarten, add Grade 1 as skills show up (recommended)</option><option value="K">Kindergarten (KG3) only</option><option value="1">Grade 1 focus</option></select></div>
    <p class="pmute" id="err" style="color:#d9435f"></p>
    <button class="pbtn" id="go">Save and continue</button></div>`;
  root().innerHTML = ''; root().append(s);
  s.querySelector('#go').onclick = async () => {
    const name = s.querySelector('#cn').value.trim(), p1 = s.querySelector('#p1').value, p2 = s.querySelector('#p2').value;
    const err = s.querySelector('#err');
    if (!name) return (err.textContent = 'Please enter a name.');
    if (!/^\d{4}$/.test(p1)) return (err.textContent = 'The PIN must be 4 digits.');
    if (p1 !== p2) return (err.textContent = 'The two PINs do not match.');
    const salt = crypto.getRandomValues(new Uint32Array(4)).join('-');
    store.set('profile', { name, salt, pinHash: await sha256(salt + p1), created: Date.now() });
    app.saveSettings({ level: s.querySelector('#lv').value });
    root().innerHTML = '';
    openAvatarMaker(() => splash(), true);
  };
}

// ---------- splash ----------
function splash() {
  const s = el('div', { class: 'splash screen' });
  s.innerHTML = `<svg class="splash-scene" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">${drawEnvironment('castle', {})}
    <g transform="translate(600 470) scale(.8)"><g class="rig pose-wave"><g class="bob">${drawCharacter('lulu')}</g></g></g></svg>
    <div class="start"><div class="logo">${T('{name}\'s')}<br>Magical Storyland<small>Listen · Watch · Imagine · Learn</small></div>
    <button class="bigplay" aria-label="Start">${icon('play')}</button></div>`;
  root().innerHTML = ''; root().append(s);
  s.querySelector('.bigplay').onclick = async () => {
    audio.unlock(); app.applySettings();
    audio.playTheme('main'); audio.sfx('magic');
    const rig = s.querySelector('.rig'); rig.classList.add('talking');
    home();
    say('Hello, {name}! Are you ready for today\'s magical story?', 'lulu');
  };
}

// ---------- home ----------
const TILES = [
  { id: 'playground', label: 'Magical Playground', env: 'meadow', host: 'twinkle', props: [{ kind: 'balloon', x: 840, y: 330, anim: 'float', opts: { color: 'pink' } }, { kind: 'cupcake', x: 380, y: 600 }] },
  { id: 'journey', label: 'Magical Adventure Path', env: 'garden', host: 'bunny', props: [{ kind: 'star', x: 840, y: 330, anim: 'pulse' }] },
  { id: 'videos', label: 'My Videos', env: 'stage', host: 'twinkle', props: [{ kind: 'note', x: 840, y: 330, anim: 'float' }, { kind: 'star', x: 380, y: 300, anim: 'pulse' }] },
  { id: 'fav', label: 'My Favorite Stories', env: 'garden', host: 'lulu', props: [{ kind: 'heart', x: 600, y: 330, anim: 'pulse' }] },
  { id: 'princess', label: 'Princess Stories', env: 'castle', host: 'bella' },
  { id: 'lulu', label: 'Kitty Stories', env: 'garden', host: 'lulu' },
  { id: 'rainbow', label: 'Unicorn Stories', env: 'sky', host: 'rainbow' },
  { id: 'science', label: 'Science Adventures', env: 'forest', host: 'ollie' },
  { id: 'sing', label: 'Sing and Dance', env: 'stage', host: 'twinkle' },
  { id: 'bedtime', label: 'Bedtime Stories', env: 'bedroom', host: 'puffy' },
  { id: 'world', label: 'My Little World', env: 'home', host: 'bunny' },
  { id: 'castle', label: 'My Magical Castle', env: 'castle', host: 'avatar' },
];
const tileThumb = (t) => renderThumb({ thumb: { env: t.env, cast: [t.host], props: t.props } }, app.avatar);

export function home() {
  audio.playTheme('main');
  const eps = app.episodes();
  const rec = progress.recommend(eps, app.settings);
  const today = rec[0]?.ep;
  const s = el('div', { class: 'home screen' });
  s.innerHTML = `<div class="topbar">
      <button class="me" aria-label="My avatar"><svg viewBox="-150 -420 300 300">${drawCharacter('avatar', { avatar: app.avatar })}</svg></button>
      <div class="hello">Hello, ${esc(app.name)}! <button class="hear" aria-label="Hear it">${icon('speaker')}</button></div>
      <button class="lockbtn" aria-label="Grown-ups">${icon('lock')}</button></div>
    <div class="wrap">
      ${today ? `<button class="hero" aria-label="Today's adventure: ${esc(T(today.title))}"><div class="thumb">${renderThumb(today, app.avatar, true)}</div><span class="tag">Today's Adventure</span>
        <div class="cap"><h2>${esc(T(today.title))}</h2><span class="playdot">${icon('play')}</span></div></button>` : ''}
      <div class="tiles">${TILES.filter((t) => ['fav', 'castle'].includes(t.id) || (['playground', 'journey'].includes(t.id) && app.settings.playground !== false) || (t.id === 'videos' && hasVideos()) || app.settings.series.includes(t.id)).map((t) => `<button class="tile" data-id="${t.id}"><div class="thumb">${tileThumb(t)}</div><span>${t.label}</span></button>`).join('')}</div>
    </div>`;
  root().innerHTML = ''; root().append(s);
  observeThumbs(s);
  s.querySelector('.hear').onclick = () => say('Hello, {name}! Tap a picture to choose a story.');
  s.querySelector('.me').onclick = () => openAvatarMaker(() => home());
  s.querySelector('.lockbtn').onclick = async () => { if (await pinGate()) openParent(); };
  s.querySelector('.hero')?.addEventListener('click', () => { say(today.title); episodeSheet(today); });
  s.querySelectorAll('.tile').forEach((b) => (b.onclick = () => {
    const t = TILES.find((x) => x.id === b.dataset.id);
    say(t.label);
    if (t.id === 'castle') openCastle(() => home());
    else if (t.id === 'playground') openPlayground();
    else if (t.id === 'journey') openJourney();
    else if (t.id === 'videos') openVideos();
    else shelf(t);
  }));
}

function shelf(t) {
  const all = app.episodes();
  const favs = progress.favorites();
  const list = t.id === 'fav' ? all.filter((e) => favs.includes(e.id)) : all.filter((e) => e.series === t.id);
  const series = SERIES.find((x) => x.id === t.id);
  if (series) audio.playTheme({ princess: 'princess', lulu: 'kitty', rainbow: 'unicorn', science: 'science', sing: 'stage', bedtime: 'bedtime', world: 'kitty' }[t.id]);
  const comp = progress.completions();
  // stories first, songs after
  list.sort((a, b) => (a.kind === 'song') - (b.kind === 'song'));
  const s = el('div', { class: 'home screen' });
  s.innerHTML = `<div class="shelf-head"><button class="roundbtn back" aria-label="Back">${icon('back')}</button><h1>${esc(series ? T(series.title) : t.label)}</h1></div>
    <div class="wrap"><div class="eps">${list.map((e) => `<button class="ep" data-id="${e.id}"><div class="thumb">${renderThumb(e, app.avatar)}</div>
      ${comp[e.id] ? `<span class="done">${icon('star')}</span>` : ''}${e.kind === 'song' ? '<span class="badge">♪ Song</span>' : ''}<div class="t">${esc(T(e.title))}</div></button>`).join('')}</div>
      ${list.length ? '' : `<div class="empty">${t.id === 'fav' ? 'Tap the heart on a story to keep it here!' : 'New stories are coming soon!'}</div>`}</div>`;
  root().innerHTML = ''; root().append(s);
  window.scrollTo(0, 0);
  observeThumbs(s);
  s.querySelector('.back').onclick = () => home();
  s.querySelectorAll('.ep').forEach((b) => (b.onclick = () => { const ep = list.find((e) => e.id === b.dataset.id); say(ep.title); episodeSheet(ep, () => shelf(t)); }));
}

function episodeSheet(ep, back = home) {
  const fav = progress.favorites().includes(ep.id);
  const resume = progress.resumePoints()[ep.id];
  const bg = el('div', { class: 'sheet-bg' });
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="${esc(T(ep.title))}"><div class="thumb">${renderThumb(ep, app.avatar)}</div><h2>${esc(T(ep.title))}</h2>
    <div class="acts"><button class="btn-big play">${icon('play')} ${resume ? 'Keep going' : 'Play'}</button>
    <button class="btn-round listen" aria-label="Listen with the screen resting">${icon('moon')}</button>
    <button class="btn-round fav ${fav ? 'on' : ''}" aria-label="Favorite">${icon('heart')}</button></div>
    ${resume ? '<button class="pbtn sec restart" style="margin-top:12px;width:100%">Start from the beginning</button>' : ''}
    ${app.settings.playground !== false ? storyPlayButton(ep) : ''}</div>`;
  document.body.append(bg);
  bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
  bg.querySelector('.play').onclick = () => { bg.remove(); playEpisode(ep, { back, start: resume || 0 }); };
  bg.querySelector('.restart')?.addEventListener('click', () => { bg.remove(); playEpisode(ep, { back, start: 0 }); });
  bg.querySelector('.listen').onclick = () => { bg.remove(); playEpisode(ep, { back, mode: 'audio', start: resume || 0 }); };
  bg.querySelector('.story-play')?.addEventListener('click', () => { bg.remove(); audio.sfx('magic'); openStoryGame(ep, () => back === home ? home() : back()); });
  bg.querySelector('.fav').onclick = (e) => { const on = progress.toggleFavorite(ep.id); e.currentTarget.classList.toggle('on', on); audio.sfx(on ? 'sparkle' : 'pop'); if (on) say('Saved to your favorites!'); };
}

// ---------- playback ----------
export function limitReached() { const lim = app.settings.dailyLimit; return lim > 0 && progress.secondsToday() >= lim * 60 + app.bonusSeconds; }
export function restScreenFor(back) { restScreen(back || home); }

export function playEpisode(ep, { back = home, mode, start = 0, onDone } = {}) {
  if (limitReached()) return restScreen(back);
  const s = app.settings;
  audio.stopMusic(0.3); audio.stopSpeech();
  const host = el('div'); root().innerHTML = ''; root().append(host);
  const m = mode || (s.mode === 'story' ? 'story' : 'interactive');
  const series = SERIES.find((x) => x.id === ep.series);
  const player = new Player(host, ep, {
    childName: app.name, avatar: app.avatar, mode: m, subtitles: s.subtitles, arabic: s.arabic, calm: ep.series === 'bedtime' || ep.calm,
    onObservation: (o) => progress.addObs({ ...o, level: ep.level }),
    onScene: (i) => progress.setResume(ep.id, i),
    onRate: (r) => app.saveSettings({ rate: r }),
    onChoice: () => {},
    onExit: ({ scene, seconds }) => { progress.logWatch({ episode: ep.id, series: ep.series, seconds, completed: false, mode: m }); progress.setResume(ep.id, scene); back(); },
    onComplete: ({ seconds }) => {
      progress.logWatch({ episode: ep.id, series: ep.series, seconds, completed: true, mode: m });
      progress.complete(ep.id); progress.setResume(ep.id, null);
      try { onDone && onDone(ep); } catch (e) { console.error(e); }
      const fresh = addSouvenir(ep);
      endScreen(ep, fresh, back);
    },
  });
  if (series) player.audioCard.querySelector('.ac-sub').textContent = m === 'audio' ? 'Listening mode. The screen can rest. Just listen!' : '';
  player.play(start);
}

function endScreen(ep, fresh, back) {
  audio.playTheme(ep.series === 'bedtime' ? 'bedtime' : 'celebrate');
  if (ep.series !== 'bedtime') audio.sfx('tada');
  const s = el('div', { class: 'end-screen' });
  const souv = ep.souvenir || 'star';
  s.innerHTML = `<div><h2>${ep.series === 'bedtime' ? 'Sweet dreams!' : 'The End!'}</h2>
    <svg class="souv" viewBox="-80 -80 160 160">${drawProp(souv, {})}</svg>
    <p style="font-family:var(--font);font-size:22px;margin:4px 0">${fresh ? 'A new treasure for your castle!' : 'Another sparkle for your castle!'}</p>
    ${ep.activity ? `<div class="activity">${icon('star')}<span>${esc(T(ep.activity))}</span></div>` : ''}
    <div class="row"><button class="btn-round again" aria-label="Watch again">${icon('replay')}</button>${app.settings.playground !== false && storyPlayButton(ep) ? `<button class="btn-round go-play" aria-label="Play in the story world" style="background:#d8f6e3;box-shadow:0 6px 0 #a9dfc0">${icon('game')}</button>` : ''}<button class="btn-big go-home" style="max-width:260px">${icon('home')} Home</button></div></div>`;
  root().innerHTML = ''; root().append(s);
  (async () => {
    await say(fresh ? 'You got a new treasure for your magical castle!' : 'Great watching, {name}!', CHARACTERS[ep.cast?.[0]] ? ep.cast[0] : 'lulu');
    if (ep.activity && document.body.contains(s)) await audio.speak(T('Here is an idea. ' + ep.activity), CHARACTERS.lulu.voice, {});
  })();
  s.querySelector('.go-home').onclick = () => { audio.stopSpeech(); back === home ? home() : back(); };
  s.querySelector('.again').onclick = () => { audio.stopSpeech(); playEpisode(ep, { back }); };
  s.querySelector('.go-play')?.addEventListener('click', () => { audio.stopSpeech(); audio.sfx('magic'); openStoryGame(ep, () => (back === home ? home() : back())); });
}

function restScreen(back) {
  audio.stopMusic(); audio.playTheme('bedtime');
  const s = el('div', { class: 'rest' });
  s.innerHTML = `<div><svg class="scene" viewBox="200 200 800 600" preserveAspectRatio="xMidYMid slice">${drawEnvironment('meadow', {})}<g transform="translate(600 560)"><g class="rig pose-sleep"><g class="bob">${drawCharacter('puffy')}</g></g></g></svg>
    <h2>Story time is done for today!</h2><p style="font-size:20px;font-family:var(--font)">Let's play outside, draw a picture, or read a book with your family.</p>
    <div class="row" style="display:flex;gap:12px;justify-content:center"><button class="btn-big go-home" style="max-width:240px">${icon('home')} Home</button><button class="btn-round more" aria-label="Grown-ups: more time">${icon('lock')}</button></div></div>`;
  root().innerHTML = ''; root().append(s);
  say('Story time is done for today. Let us play outside, or read a book with your family!', 'puffy');
  s.querySelector('.go-home').onclick = () => { audio.stopSpeech(); home(); };
  s.querySelector('.more').onclick = async () => { if (await pinGate('Add 15 more minutes?')) { app.bonusSeconds += 15 * 60; toast('15 minutes added for today'); back(); } };
}

// Pause thumbnail animations that are off-screen (saves battery on phones).
function observeThumbs(scope) {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '80px' });
  scope.querySelectorAll('.thumb').forEach((t) => io.observe(t));
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// ---------- boot ----------
document.addEventListener('visibilitychange', () => { if (document.hidden) { audio.stopSpeech(); audio.ctx && audio.ctx.suspend(); } else audio.resume(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:' && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
app.applySettings();
const devEp = location.hostname === 'localhost' && new URLSearchParams(location.search).get('ep'); // dev QA: /?ep=<id>&speed=8
if (!app.profile) setup();
else if (devEp && app.episodes().find((e) => e.id === devEp)) { splash(); root().querySelector('.bigplay').addEventListener('click', () => setTimeout(() => episodeSheet(app.episodes().find((e) => e.id === devEp)), 50)); }
else splash();
