// Daily Magical Adventure: an optional, recommended path through the day's play.
// story (≈5 min) -> story recap (≈2 min) -> a game linked to the story (≈5 min) -> make or move (3–5 min).
// The parent sets the length (Settings). The child can tap any stone, skip, or stop at any time.
// Nothing starts automatically: every step waits for a tap.
import { el, store, today } from '../util.js';
import { audio } from '../audio.js';
import { drawProp } from '../art/props.js';
import { icon, renderThumb } from '../engine/player.js';
import { app, home, say, playEpisode } from '../app.js';
import { progress } from '../progress.js';
import { byId, linkFor, GAMES } from './catalog.js';
import { SKILL_MAP } from '../data/curriculum.js';
import { openPlay, openPlayground } from './playground.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const JOURNEY_LENGTHS = { short: ['story', 'game'], standard: ['story', 'recap', 'game', 'make'], long: ['story', 'recap', 'game', 'make', 'move'] };

function planToday() {
  const saved = store.get('journey', null);
  const len = app.settings.journey || 'standard';
  if (saved && saved.d === today() && saved.len === len) return saved;
  const eps = app.episodes().filter((e) => e.kind !== 'song');
  const ep = progress.recommend(eps, app.settings)[0]?.ep;
  const link = ep && linkFor(ep.id, ep);
  const day = new Date().getDate();
  const steps = [];
  for (const t of JOURNEY_LENGTHS[len] || JOURNEY_LENGTHS.standard) {
    if (t === 'story' && ep) steps.push({ t, id: ep.id });
    if (t === 'recap' && ep && ep.scenes?.length >= 3) steps.push({ t, id: ep.id });
    if (t === 'game') steps.push({ t, id: (link && link.id) || recommendedGame()?.id || 'letter-catcher', story: link ? ep.id : null });
    if (t === 'make') steps.push({ t, id: ['art', 'dressup', 'dollhouse', 'pets', 'bakery'][day % 5] });
    if (t === 'move') steps.push({ t, id: 'dance' });
  }
  const plan = { d: today(), len, steps, done: [] };
  store.set('journey', plan);
  return plan;
}
// guided games practising skills that are still beginning/developing (or not explored yet)
export function recommendedGames(n = 3) {
  const st = progress.allStatus();
  const lastStory = progress.watch().filter((w) => w.completed).slice(-1)[0];
  const out = [];
  const link = lastStory && linkFor(lastStory.episode, { id: lastStory.episode, kind: String(lastStory.episode).startsWith('song-') ? 'song' : '' });
  if (link) out.push({ g: link, reason: 'Brings the last finished story to life' });
  for (const g of GAMES.filter((x) => x.kind === 'guided')) {
    if (out.length >= n) break; if (out.find((o) => o.g.id === g.id)) continue;
    if (app.settings.level === 'K' && g.grade === '1') continue;
    const s = (g.skills || []).find((id) => ['beginning', 'developing'].includes(st[id]?.status));
    if (s) out.push({ g, reason: `Practices ${SKILL_MAP[s].label.toLowerCase()} (${st[s].status})` });
  }
  const rg = recommendedGame(); if (out.length < n && rg && !out.find((o) => o.g.id === rg.id)) out.push({ g: rg, reason: 'Explores new skills' });
  return out.slice(0, n);
}
export function recommendedGame() {
  const st = progress.allStatus();
  const score = (g) => (g.skills || []).reduce((a, s) => a + ({ beginning: 3, developing: 2.5, 'not-explored': 1, consistent: 0, ready: -1 }[st[s]?.status] ?? 0), 0)
    - (app.settings.level === 'K' && g.grade === '1' ? 5 : 0) - progress.plays().filter((p) => p.game === g.id && Date.now() - p.t < 864e5).length * 2;
  return GAMES.filter((g) => g.kind === 'guided').map((g) => ({ g, s: score(g) })).sort((a, b) => b.s - a.s)[0]?.g;
}

const STEP_INFO = {
  story: { label: 'Watch a story', mins: '5 min' },
  recap: { label: 'Tell the story back', mins: '2 min' },
  game: { label: 'Play a game', mins: '5 min' },
  make: { label: 'Make something', mins: '3–5 min' },
  move: { label: 'Sing and dance', mins: '3–5 min' },
};

export function openJourney() {
  const plan = planToday();
  const eps = app.episodes();
  const s = el('div', { class: 'journey' });
  const stepThumb = (st) => {
    if (st.t === 'story' || st.t === 'recap') { const ep = eps.find((e) => e.id === st.id); return ep ? renderThumb(ep, app.avatar) : ''; }
    const m = byId(st.id); return m ? renderThumb({ thumb: m.thumb }, app.avatar) : '';
  };
  const title = (st) => {
    if (st.t === 'story' || st.t === 'recap') { const ep = eps.find((e) => e.id === st.id); return ep ? ep.title.replace('{name}', app.name) : ''; }
    return (byId(st.id)?.title || '');
  };
  const nextIdx = plan.steps.findIndex((_, i) => !plan.done.includes(i));
  const allDone = nextIdx < 0;
  s.innerHTML = `<div style="width:min(520px,100%);display:flex;align-items:center;gap:10px"><button class="roundbtn back" aria-label="Back">${icon('back')}</button><span style="flex:1"></span><button class="roundbtn hear" aria-label="Hear it">${icon('speaker')}</button></div>
    <h1>${allDone ? 'What a magical day!' : "Today's Magical Adventure"}</h1>
    <div class="stones">${plan.steps.map((st, i) => `<button class="stone ${plan.done.includes(i) ? 'done' : ''} ${i === nextIdx ? 'now' : ''}" data-i="${i}">
      <div class="st-art">${stepThumb(st)}</div><div><b>${STEP_INFO[st.t].label}</b><small>${esc(title(st))} · ${STEP_INFO[st.t].mins}</small></div>
      ${plan.done.includes(i) ? `<span class="tick">${icon('star')}</span>` : ''}</button>`).join('')}</div>
    <div class="jrow">${allDone ? `<svg viewBox="-80 -80 160 160" style="width:120px;height:120px" class="pop-in">${drawProp('star', {})}</svg>` : ''}
      <button class="btn-big stop" style="max-width:280px">${icon('home')} ${allDone ? 'Home' : 'Stop for today'}</button></div>
    <p style="font-family:var(--font);font-size:18px;opacity:.75;text-align:center;max-width:420px">You can pick any stone, skip one, or stop whenever you like.</p>`;
  const root = document.getElementById('app'); root.innerHTML = ''; root.append(s);
  audio.playTheme(allDone ? 'celebrate' : 'main');
  const talk = () => {
    if (allDone) return say('What a magical day, {name}! You watched, played and made something. Time for a rest!', 'lulu');
    const st = plan.steps[nextIdx];
    const lines = { story: 'First, let us watch a story together!', recap: 'Can you tell the story back? Put the pictures in order!', game: 'Now let us play in the story world!', make: 'Time to make something of your own!', move: 'Let us sing and dance!' };
    return say(lines[st.t], 'lulu');
  };
  talk();
  if (allDone) { audio.sfx('tada'); }
  s.querySelector('.hear').onclick = talk;
  s.querySelector('.back').onclick = () => { audio.stopSpeech(); openPlayground(); };
  s.querySelector('.stop').onclick = () => { audio.stopSpeech(); home(); };
  s.querySelectorAll('.stone').forEach((b) => (b.onclick = () => { audio.stopSpeech(); audio.sfx('magic'); runStep(plan, +b.dataset.i); }));
}

function markDone(i) { const p = store.get('journey'); if (p && !p.done.includes(i)) { p.done.push(i); store.set('journey', p); } }

function runStep(plan, i) {
  const st = plan.steps[i];
  const back = () => openJourney();
  if (st.t === 'story') {
    const ep = app.episodes().find((e) => e.id === st.id); if (!ep) { markDone(i); return back(); }
    return playEpisode(ep, { back, onDone: () => markDone(i) });
  }
  if (st.t === 'recap') return openPlay(byId('story-sequence'), { back, custom: { name: 'Story recap', episode: st.id }, onComplete: () => markDone(i) });
  const m = byId(st.id); if (!m) { markDone(i); return back(); }
  const started = Date.now();
  // games finish with their end card; free play counts as done after a minute of play
  const doneBack = () => { if (m.kind !== 'guided' && Date.now() - started > 60000) markDone(i); back(); };
  return openPlay(m, { back: doneBack, fromStory: st.story || undefined, onComplete: () => markDone(i) });
}
