// Parent dashboard (PIN-protected): observations, curriculum coverage, weekly summary,
// settings, story studio, and data export/deletion.
import { el, store, sha256, fill } from './util.js';
import { audio } from './audio.js';
import { SKILLS, SKILL_MAP, DOMAINS } from './data/curriculum.js';
import { progress, STATUS } from './progress.js';
import { allEpisodes, SERIES } from './content/index.js';
import { CHARACTERS } from './art/characters.js';
import { app, home, toast, playEpisode, checkPin } from './app.js';
import { GAMES, PLACES, ALL as PLAY_ALL, byId as playById, linkFor } from './play/catalog.js';
import { recommendedGames } from './play/journey.js';
import { videosTab, videoWeek } from './videos.js';
import { studio, STUDIO_TOPICS, THEMES, buildTemplate, generateWithClaude, validate, COST_NOTE } from './studio.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const T = (s) => fill(s, { name: app.name });
const mins = (s) => Math.round(s / 60);

export function openParent(tab = 'overview') {
  audio.stopMusic(0.3);
  const p = el('div', { class: 'parent', role: 'dialog', 'aria-label': 'Parent area' });
  const tabs = [['overview', 'Overview'], ['skills', 'Learning'], ['stories', 'Stories'], ['play', 'Playground'], ['videos', 'Videos'], ['settings', 'Settings'], ['studio', 'Story Studio'], ['data', 'Data & privacy'], ['about', 'About']];
  p.innerHTML = `<div class="ph"><div class="ph-row"><h1>Parent area · ${esc(app.name)}</h1><button class="pbtn sec close">Back to child view</button></div>
    <div class="tabs">${tabs.map(([id, l]) => `<button data-t="${id}">${l}</button>`).join('')}</div></div><div class="pbody"></div>`;
  document.body.append(p);
  const body = p.querySelector('.pbody');
  const show = (t) => { p.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); body.innerHTML = ''; VIEWS[t](body, show); p.scrollTo(0, 0); };
  p.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => show(b.dataset.t)));
  p.querySelector('.close').onclick = () => { p.remove(); home(); };
  show(tab);
}

const VIEWS = {
  overview(b) {
    const eps = allEpisodes();
    const w = progress.weekly(eps);
    const st = progress.allStatus();
    const count = (s) => Object.values(st).filter((x) => x.status === s).length;
    const rec = progress.recommend(app.episodes(), app.settings).slice(0, 4);
    const struggles = progress.struggles();
    const favChars = Object.entries(w.chars).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => CHARACTERS[c]?.full).filter(Boolean);
    b.innerHTML = `
      <div class="pcard"><h2>This week</h2>
        <div class="kpis"><div class="kpi"><b>${mins(w.seconds)} min</b><span>time watching / listening</span></div>
          <div class="kpi"><b>${w.completed}</b><span>stories finished</span></div>
          <div class="kpi"><b>${minsOf(progress.plays().filter((x) => x.t >= Date.now() - 7 * 864e5))} min</b><span>time in the playground</span></div>
          <div class="kpi"><b>${w.responses}</b><span>answers in stories and guided games</span></div>
          <div class="kpi"><b>${w.independent}</b><span>answered without help, first try</span></div>
          <div class="kpi"><b>${w.days}</b><span>days with story time</span></div></div>
        <p class="pmute">Watching and playing time is never treated as learning. Skill estimates use only answers given in stories and guided games, and need several independent answers on different days. Free play, art, dress-up and dancing record no academic results.</p></div>
      ${weekBreakdown()}
      <div class="pcard"><h2>Weekly learning summary</h2>${weeklyText(w, st, struggles, favChars)}</div>
      ${skillsCard(st, struggles)}
      ${favoritesCard(w)}
      <div class="pcard"><h2>Skills at a glance</h2>
        <div class="kpis">${['consistent', 'ready', 'developing', 'beginning', 'not-explored'].map((s) => `<div class="kpi"><b>${count(s)}</b><span class="chip st-${s}">${STATUS[s].label}</span></div>`).join('')}</div></div>
      <div class="pcard"><h2>Recommended next: games</h2><table class="table">${recommendedGames(3).map((r) => `<tr><td><b>${esc(r.g.title)}</b><br><span class="pmute">${r.g.grade === '1' ? 'Grade 1' : r.g.grade === 'K-1' ? 'KG–Grade 1' : 'KG'}</span></td><td>${esc(r.reason)}</td></tr>`).join('')}</table></div>
      <div class="pcard"><h2>Recommended next: stories</h2><table class="table">${rec.map((r) => `<tr><td><b>${esc(T(r.ep.title))}</b><br><span class="pmute">${esc(SERIES.find((s) => s.id === r.ep.series)?.short || '')} · ${r.ep.level === '1' ? 'Grade 1' : 'KG'}</span></td><td>${esc(r.reason)}</td></tr>`).join('')}</table></div>`;
  },

  skills(b) {
    const st = progress.allStatus();
    const cover = (lvl) => { const ks = SKILLS.filter((s) => s.level === lvl && s.type === 'standard'); const ex = ks.filter((s) => st[s.id].status !== 'not-explored').length; const cs = ks.filter((s) => ['consistent', 'ready'].includes(st[s.id].status)).length; return { n: ks.length, ex, cs }; };
    const k = cover('K'), g = cover('1');
    const lib = allEpisodes(); const inLib = new Set([...lib.flatMap((e) => e.skills || []), ...PLAY_ALL.filter((g) => g.kind === 'guided' || g.id === 'bakery').flatMap((g) => g.skills || [])]);
    const src = {}; progress.obs().forEach((o) => { const k = (src[o.skill] ||= {}); k[o.source === 'game' ? 'game' : 'story'] = (k[o.source === 'game' ? 'game' : 'story'] || 0) + 1; });
    b.innerHTML = `<div class="pcard"><h2>Curriculum coverage</h2>
      <p><b>Kindergarten (KG3)</b>: ${k.ex} of ${k.n} standards explored, ${k.cs} demonstrated consistently.</p><div class="bar"><i style="width:${(100 * k.ex) / k.n}%"></i></div>
      <p><b>Grade 1</b>: ${g.ex} of ${g.n} standards explored, ${g.cs} demonstrated consistently.</p><div class="bar"><i style="width:${(100 * g.ex) / g.n}%"></i></div>
      <p class="pmute">Standards: Common Core (English, Math) and NGSS (Science). "Enrichment" items support early learning but are not K–1 requirements. ${SKILLS.filter((s) => !inLib.has(s.id)).length} listed skills have no story or game yet.</p></div>
      ${Object.entries(DOMAINS).map(([d, info]) => `<div class="pcard"><h2 style="color:${info.color}">${info.label}</h2>
        ${SKILLS.filter((s) => s.domain === d).map((s) => { const x = st[s.id];
          return `<div class="skill"><div><b>${esc(s.label)}</b> <span class="pill">${s.level === '1' ? 'Grade 1' : 'KG'}</span>${s.type === 'enrichment' ? '<span class="pill">enrichment</span>' : ''}${inLib.has(s.id) ? '' : '<span class="pill">no story or game yet</span>'}</div><span class="chip st-${x.status}">${STATUS[x.status].label}</span>
          <small>${esc(s.code)}${x.n ? ` · ${x.ind} without help · ${x.guided || 0} with help · ${x.days} day(s)${src[s.id] ? ` · ${src[s.id].story || 0} in stories, ${src[s.id].game || 0} in games` : ''}` : ''}</small></div>`; }).join('')}</div>`).join('')}`;
  },

  stories(b) {
    const comp = progress.completions(), favs = progress.favorites();
    const eps = allEpisodes();
    b.innerHTML = `<div class="pcard"><h2>Library</h2><p class="pmute">${eps.filter((e) => e.kind !== 'song').length} stories and ${eps.filter((e) => e.kind === 'song').length} songs. Tap a title to preview it (preview answers are not recorded).</p>
      ${SERIES.map((s) => { const list = eps.filter((e) => e.series === s.id); return `<h3>${esc(T(s.title))} <span class="pmute">(${list.length})</span></h3><table class="table">${list.map((e) => `<tr><td><a href="#" data-p="${e.id}">${esc(T(e.title))}</a>${favs.includes(e.id) ? ' ♥' : ''}<br><span class="pmute">${esc(e.objective || '')}</span></td><td>${e.level === '1' ? 'Gr 1' : 'KG'}</td><td>${comp[e.id] ? `✓ ×${comp[e.id]}` : ''}</td></tr>`).join('')}</table>`; }).join('')}</div>`;
    b.querySelectorAll('[data-p]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); preview(eps.find((x) => x.id === a.dataset.p)); }));
  },

  play(b) {
    const plays = progress.plays(), obs = progress.obs();
    const row = (m) => {
      const ps = plays.filter((p) => p.game === m.id); const os = obs.filter((o) => o.game === m.id);
      const last = ps.length ? new Date(ps[ps.length - 1].t).toLocaleDateString() : '—';
      const lv = store.get('glv:' + m.id, null);
      return `<tr><td><b>${esc(m.title)}</b><br><span class="pmute">${esc(m.objective || '')}</span>${(m.story || []).length ? `<br><span class="pmute">Story: ${esc((m.story || []).map((id) => T(allEpisodes().find((e) => e.id === id)?.title || id)).join(', '))}</span>` : ''}</td>
        <td>${ps.length} · ${minsOf(ps)} min${m.kind === 'guided' ? `<br><span class="pmute">${os.filter((o) => o.result === 'independent').length} without help, ${os.filter((o) => o.result !== 'independent').length} with help${lv != null ? `; level ${lv + 1}` : ''}</span>` : ''}<br><span class="pmute">last: ${last}</span></td></tr>`;
    };
    const kinds = [['guided', 'Guided learning games'], ['free', 'Imaginative free play'], ['creative', 'Creative'], ['movement', 'Music and movement']];
    b.innerHTML = `<div class="pcard"><h2>Magical Playground</h2><p class="pmute">${PLACES.length} places and ${GAMES.length} mini-games. Sessions · minutes. Guided games adjust their suggested level slowly: up after two mostly-independent sessions, down after two sessions that needed a lot of help. Your child can always pick any level.</p></div>
      ${kinds.map(([k, l]) => { const list = PLAY_ALL.filter((m) => m.kind === k); return list.length ? `<div class="pcard"><h2>${l}</h2><table class="table">${list.map(row).join('')}</table></div>` : ''; }).join('')}`;
  },

  settings(b, show) {
    const s = app.settings;
    const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, l]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const range = (id, v) => `<input id="${id}" type="range" min="0" max="1" step="0.05" value="${v}">`;
    b.innerHTML = `<div class="pcard"><h2>Learning</h2>
      <div class="field"><label>Curriculum level</label>${sel('level', [['auto', 'Automatic (adaptive)'], ['K', 'Kindergarten (KG3)'], ['1', 'Grade 1']], s.level)}</div>
      <div class="field"><label>Story style</label>${sel('mode', [['interactive', 'Interactive: characters ask questions'], ['story', 'Story only: no interruptions (characters show the answers)']], s.mode)}</div>
      <div class="toggle"><span>English subtitles</span><input type="checkbox" id="subtitles" ${s.subtitles ? 'checked' : ''}></div>
      <div class="toggle"><span>Arabic help for key words (shown under subtitles)</span><input type="checkbox" id="arabic" ${s.arabic ? 'checked' : ''}></div></div>
    <div class="pcard"><h2>Sound</h2>
      <div class="field"><label>Music volume</label>${range('music', s.music)}</div>
      <div class="field"><label>Voice volume</label>${range('voice', s.voice)}</div>
      <div class="field"><label>Sound effects</label>${range('sfx', s.sfx)}</div>
      <div class="field"><label>Voice speed</label>${sel('rate', [[0.8, 'Slower'], [1, 'Normal']], s.rate)}</div>
      <div class="field"><label>Voice style</label>${sel('voiceStyle', [['clear', 'Clear (easier to understand)'], ['cute', 'Cute high character voices']], s.voiceStyle)}</div>
      <button class="pbtn sec" id="testv">Test voices</button> <span class="pmute" id="vinfo"></span></div>
    <div class="pcard"><h2>Screen time & motion</h2>
      <div class="field"><label>Daily limit (stories and playground together)</label>${sel('dailyLimit', [[0, 'No limit'], [15, '15 minutes'], [20, '20 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '60 minutes']], s.dailyLimit)}</div>
      <div class="field"><label>Animation intensity</label>${sel('motion', [['full', 'Full'], ['gentle', 'Gentle (less background motion)']], s.motion)}</div>
      <div class="field"><label>Parent area theme</label>${sel('theme', [['auto', 'Match device'], ['light', 'Light'], ['dark', 'Dark']], s.theme)}</div>
      <p class="pmute">There is no autoplay, no streaks and no notifications. Every story ends with a natural stopping point.</p></div>
    <div class="pcard"><h2>Magical Playground</h2>
      <div class="toggle"><span>Show the Magical Playground and the Adventure Path</span><input type="checkbox" id="playground" ${s.playground !== false ? 'checked' : ''}></div>
      <div class="field"><label>Daily Magical Adventure length</label>${sel('journey', [['short', 'Short, about 10 minutes: a story and a game'], ['standard', 'Standard, about 15 minutes: story, retell, game, make something'], ['long', 'Long, about 20 minutes: adds singing and dancing']], s.journey || 'standard')}</div>
      <p class="pmute">The adventure is only a suggestion: your child can skip steps, choose another activity, or stop at any time. Playground time counts toward the daily limit above.</p></div>
    <div class="pcard"><h2>Series shown to your child</h2>${SERIES.map((x) => `<div class="toggle"><span>${esc(T(x.title))}</span><input type="checkbox" class="ser" value="${x.id}" ${s.series.includes(x.id) ? 'checked' : ''}></div>`).join('')}</div>
    <div class="pcard"><h2>Profile & PIN</h2>
      <div class="field"><label>Child's name</label><input type="text" id="cname" value="${esc(app.name)}" maxlength="20"></div>
      <div class="field"><label>New 4-digit PIN (leave blank to keep)</label><input type="password" id="npin" inputmode="numeric" maxlength="4"></div></div>
    <div class="pcard"><h2>Offline</h2><p class="pmute">The app saves itself on this device the first time it loads, so stories keep working without internet. Voices come from the device's speech engine, which works offline on most iPhones and Android phones.</p><button class="pbtn sec" id="offline">Check offline readiness</button> <span class="pmute" id="offinfo"></span></div>
    <button class="pbtn" id="save">Save settings</button>`;
    b.querySelector('#testv').onclick = () => { audio.unlock(); const v = audio.voices.slice(0, 6).map((x) => x.name).join(', '); b.querySelector('#vinfo').textContent = v ? 'Device voices: ' + v : 'No English voices found on this device.'; audio.speak(T('Hello {name}! I am Lulu.'), CHARACTERS.lulu.voice).then(() => audio.speak('And I am Ollie the Owl. Hoo hoo!', CHARACTERS.ollie.voice)); };
    b.querySelector('#offline').onclick = async () => { const keys = 'caches' in window ? await caches.keys() : []; let n = 0; for (const k of keys) n += (await (await caches.open(k)).keys()).length; b.querySelector('#offinfo').textContent = n ? `${n} files saved for offline use.` : 'Not cached yet (needs to be opened from the web address once).'; };
    b.querySelector('#save').onclick = async () => {
      const g = (id) => b.querySelector('#' + id);
      const series = [...b.querySelectorAll('.ser:checked')].map((x) => x.value);
      app.saveSettings({ level: g('level').value, mode: g('mode').value, subtitles: g('subtitles').checked, arabic: g('arabic').checked, music: +g('music').value, voice: +g('voice').value, sfx: +g('sfx').value, rate: +g('rate').value, voiceStyle: g('voiceStyle').value, dailyLimit: +g('dailyLimit').value, motion: g('motion').value, theme: g('theme').value, playground: g('playground').checked, journey: g('journey').value, series: series.length ? series : SERIES.map((x) => x.id) });
      const prof = store.get('profile'); prof.name = g('cname').value.trim() || prof.name;
      const np = g('npin').value; if (np) { if (!/^\d{4}$/.test(np)) return toast('PIN must be 4 digits'); prof.pinHash = await sha256(prof.salt + np); }
      store.set('profile', prof); toast('Saved'); show('settings');
    };
  },

  studio(b, show) {
    const list = studio.list();
    const key = store.get('claudeKey', '');
    b.innerHTML = `<div class="pcard"><h2>Make a new story</h2>
      <p class="pmute">New stories stay hidden from your child until you preview and approve them.</p>
      <div class="field"><label>What to learn</label><select id="topic">${STUDIO_TOPICS.map((t) => `<option value="${t.id}">${t.label}</option>`).join('')}</select></div>
      <div class="field"><label>Level</label><select id="grade"><option value="K">Kindergarten</option><option value="1">Grade 1</option></select></div>
      <div class="field"><label>Favorite character</label><select id="hero">${Object.entries(CHARACTERS).filter(([k]) => !['avatar', 'sparky'].includes(k)).map(([k, c]) => `<option value="${k}">${c.full}</option>`).join('')}</select></div>
      <div class="field"><label>Story world</label><select id="theme">${Object.entries(THEMES).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div>
      <div class="field"><label>Length</label><select id="length"><option value="short">Short (about 3 min)</option><option value="medium">Medium (about 4 min, with a song)</option></select></div>
      <div class="field"><label>Vocabulary</label><select id="difficulty"><option value="simple">Simple</option><option value="a few new words">A few new words</option></select></div>
      <div class="field"><label>Extra ideas (Claude only, optional)</label><textarea id="notes" maxlength="300" placeholder="e.g. a story about visiting grandma, with a lost kitten"></textarea></div>
      <div class="prow"><button class="pbtn" id="tpl">Build with the free story builder</button><button class="pbtn sec" id="ai" ${key ? '' : 'disabled'}>Write with Claude (paid)</button></div>
      <p class="pmute" id="status"></p></div>
    <div class="pcard"><h2>Claude connection (optional)</h2><p class="pmute">${COST_NOTE} The key is stored only on this device and sent only to Anthropic. Leave this empty to use only the free builder.</p>
      <div class="field"><label>Anthropic API key</label><input type="password" id="key" value="${key ? '••••••••' : ''}" placeholder="sk-ant-…" autocomplete="off"></div>
      <div class="prow"><button class="pbtn sec" id="savekey">Save key</button><button class="pbtn sec" id="delkey">Remove key</button></div></div>
    <div class="pcard"><h2>Your stories (${list.length})</h2>${list.length ? list.slice().reverse().map((e) => { const v = validate(e); return `<div class="studio-ep"><b>${esc(e.title)}</b> <span class="pill">${e.generator}</span><span class="pill">${e.level === '1' ? 'Grade 1' : 'KG'}</span>${e.approved ? '<span class="pill" style="background:#d8f6e3">visible to child</span>' : '<span class="pill" style="background:#fff1c7">waiting for review</span>'}
      <p class="pmute">${esc(e.objective)}${e.usage ? ` · ${e.usage.input_tokens} in / ${e.usage.output_tokens} out tokens` : ''}</p>
      ${v.issues.length ? `<p style="color:#d9435f">Blocked: ${v.issues.map(esc).join('; ')}</p>` : ''}${v.warn.length ? `<p class="pmute">Note: ${v.warn.map(esc).join('; ')}</p>` : ''}
      <div class="prow"><button class="pbtn sec" data-a="prev" data-id="${e.id}">Preview</button>${e.approved ? `<button class="pbtn sec" data-a="hide" data-id="${e.id}">Hide</button>` : `<button class="pbtn" data-a="ok" data-id="${e.id}" ${v.ok ? '' : 'disabled'}>Approve</button>`}<button class="pbtn danger" data-a="del" data-id="${e.id}">Delete</button></div></div>`; }).join('') : '<p class="pmute">No stories yet.</p>'}</div>`;
    const params = () => Object.fromEntries(['topic', 'grade', 'hero', 'theme', 'length', 'difficulty', 'notes'].map((k) => [k, b.querySelector('#' + k).value]));
    const status = b.querySelector('#status');
    const addChecked = (ep) => { const v = validate(ep); studio.add(ep); toast(v.ok ? 'Story ready to preview' : 'Story needs fixes'); show('studio'); };
    b.querySelector('#tpl').onclick = () => addChecked(buildTemplate(params()));
    b.querySelector('#ai').onclick = async (e) => {
      if (!confirm('This will use your Anthropic API account (about US $0.12–$0.25). Continue?')) return;
      e.target.disabled = true;
      try { addChecked(await generateWithClaude(params(), store.get('claudeKey'), (m) => (status.textContent = m))); }
      catch (err) { status.textContent = 'Could not create the story: ' + err.message; e.target.disabled = false; }
    };
    b.querySelector('#savekey').onclick = () => { const v = b.querySelector('#key').value.trim(); if (v && !v.startsWith('•')) { store.set('claudeKey', v); toast('Key saved on this device'); show('studio'); } };
    b.querySelector('#delkey').onclick = () => { store.del('claudeKey'); toast('Key removed'); show('studio'); };
    b.querySelectorAll('[data-a]').forEach((x) => (x.onclick = () => {
      const id = x.dataset.id, a = x.dataset.a, ep = studio.list().find((e) => e.id === id);
      if (a === 'prev') preview(ep);
      if (a === 'ok') { studio.update(id, { approved: true }); toast('Approved: now in the library'); show('studio'); }
      if (a === 'hide') { studio.update(id, { approved: false }); show('studio'); }
      if (a === 'del' && confirm('Delete this story?')) { studio.remove(id); show('studio'); }
    }));
  },

  videos(b, show) { videosTab(b, show); },

  data(b, show) {
    b.innerHTML = `<div class="pcard"><h2>Where data lives</h2><p>All progress, drawings and settings are stored only in this browser on this device. There are no accounts, ads, analytics or trackers. The two fonts load from Google Fonts (no personal data is sent; the app works with built-in fonts if they are blocked). The microphone and camera are never used. Outside services are used only if you turn them on: Claude, if you add your own key in the Story Studio; and YouTube (Google), if you add videos in the Videos tab, when the video list is read and when a video plays (privacy-enhanced mode; nothing about your child is sent).</p>
      <p class="pmute">To use the app on a second parent's phone, export here and import there. (There is no cloud sync. See About.)</p></div>
      <div class="pcard"><h2>Export / import</h2><div class="prow"><button class="pbtn" id="exp">Export all data (JSON)</button><label class="pbtn sec" style="cursor:pointer">Import data<input type="file" id="imp" accept="application/json" hidden></label></div></div>
      <div class="pcard"><h2>Delete</h2><div class="prow"><button class="pbtn danger" id="delprog">Delete learning records</button><button class="pbtn danger" id="delall">Delete everything and start over</button></div></div>`;
    b.querySelector('#exp').onclick = () => {
      const data = Object.fromEntries(store.keys().filter((k) => k !== 'claudeKey' && k !== 'ytKey').map((k) => [k, store.get(k)]));
      const blob = new Blob([JSON.stringify({ app: 'magical-storyland', v: 1, exported: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `storyland-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    };
    b.querySelector('#imp').onchange = async (e) => {
      try { const j = JSON.parse(await e.target.files[0].text()); if (j.app !== 'magical-storyland') throw 0; if (!confirm('Replace data on this device with the backup?')) return; Object.entries(j.data).forEach(([k, v]) => store.set(k, v)); toast('Imported'); location.reload(); }
      catch { toast('That file is not a Storyland backup'); }
    };
    b.querySelector('#delprog').onclick = async () => { if (!confirm('Delete all learning observations, viewing, video and play history and completions? (Drawings, outfits, the dollhouse and your approved videos are kept.) This cannot be undone.')) return; ['obs', 'watch', 'completions', 'resume', 'plays', 'journey', 'vwatch'].forEach((k) => store.del(k)); store.keys().filter((k) => k.startsWith('glv:')).forEach((k) => store.del(k)); toast('Learning records deleted'); show('data'); };
    b.querySelector('#delall').onclick = async () => { const pin = prompt('Type the parent PIN to delete everything (cannot be undone):'); if (!pin || !(await checkPin(pin))) return toast('Not deleted'); store.clearAll(); location.reload(); };
  },

  about(b) {
    b.innerHTML = `<div class="pcard"><h2>How it works</h2><ul>
      <li><b>Animation:</b> every scene is drawn live with vector art: characters have rigs (blinking, talking, walking, dancing, expressions), the worlds move (clouds, water, fish, stars, weather), and the camera pans and zooms. Stories are data files, so new episodes need no app changes.</li>
      <li><b>Voices:</b> characters speak through your device's built-in speech engine with different voices, pitches and speeds per character. “Clear” voice style (the default) keeps voices close to natural pitch and a little slower so words are easy to understand; “Cute” uses the higher character voices, which some phones make blurry. Quality depends on the phone: newer iPhones and Android phones with "enhanced" or "natural" English voices sound best (Settings → Accessibility → Spoken Content on iPhone).</li>
      <li><b>Songs:</b> music is original and generated live (music box, harp, bells, xylophone, flute). Lyrics are chanted in rhythm by the characters' speech voices, not sung by a human singer.</li>
      <li><b>Magical Playground:</b> eight places (bakery, dress-up, pets, dollhouse, art studio, dance party, treasure hunt, supermarket) and mini-games built from the same characters and worlds as the stories. Every story has a linked game. Guided games record answers; free play, art, dress-up and dancing record nothing academic.</li>
      <li><b>Learning records:</b> only answers given inside stories and guided games count. "Demonstrated consistently" needs at least 3 first-try answers over 2+ days with a recent success rate of 75% or more. No scores are shown to your child.</li></ul></div>
    <div class="pcard"><h2>Current limitations</h2><ul>
      <li>The library is smaller than the 60-episode target; see the Stories tab for the exact count.</li>
      <li>No cloud sync between parents' devices yet (use Export / Import). Real sync needs a small hosted database and accounts.</li>
      <li>Speech voices are synthetic and vary by device; there is no pre-recorded human narration. Animal and instrument sounds are synthesized, not recordings.</li>
      <li>Arabic help speaks aloud only when the device has an Arabic voice installed; otherwise it is shown as text.</li>
      <li>Curriculum mapping was written for this app and has not been reviewed by an independent educator.</li></ul></div>`;
  },
};

const minsOf = (list) => Math.round(list.reduce((a, x) => a + (x.seconds || 0), 0) / 60);
function weekBreakdown() {
  const since = Date.now() - 7 * 864e5;
  const watch = progress.watch().filter((x) => x.t >= since), plays = progress.plays().filter((x) => x.t >= since);
  const song = (x) => String(x.episode).startsWith('song-');
  const kind = (k) => plays.filter((p) => p.kind === k);
  const drawings = store.get('drawings', []).filter((d) => d.t >= since).length;
  const rows = [
    ['Stories watched', minsOf(watch.filter((x) => x.mode !== 'audio' && !song(x))), `${watch.filter((x) => x.completed && x.mode !== 'audio' && !song(x)).length} finished`],
    ['Listening (listen mode and songs)', minsOf(watch.filter((x) => x.mode === 'audio' || song(x))), `${watch.filter((x) => x.mode === 'audio' || song(x)).length} sessions`],
    ['Guided learning games', minsOf(kind('guided')), `${kind('guided').filter((p) => p.completed).length} games finished`],
    ['Imaginative free play', minsOf(kind('free')), `${kind('free').length} visits (bakery, dress-up, pets, dollhouse)`],
    ['Creative activities', minsOf(kind('creative')), `${drawings} drawing${drawings === 1 ? '' : 's'} saved`],
    ['Music and movement', minsOf(kind('movement')), `${kind('movement').length} dance-party visits`],
  ];
  const vw = videoWeek(); if (vw.n) rows.push(['YouTube videos (approved by you)', Math.round(vw.secs / 60), `${vw.n} watched, ${vw.done} to the end`]);
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return `<div class="pcard"><h2>How this week was spent</h2><table class="table">${rows.map(([l, m, d]) => `<tr><td style="width:44%"><b>${l}</b><br><span class="pmute">${d}</span></td><td>${m} min<div class="bar" style="margin-top:4px"><i style="width:${(100 * m) / max}%"></i></div></td></tr>`).join('')}</table></div>`;
}
function skillsCard(st, struggles) {
  const shown = SKILLS.filter((x) => ['consistent', 'ready'].includes(st[x.id].status));
  const practice = [...new Set([...struggles, ...SKILLS.filter((x) => st[x.id].status === 'beginning' && st[x.id].n >= 3).map((x) => x.id)])];
  return `<div class="pcard"><h2>Skills demonstrated</h2>${shown.length ? `<p>${shown.map((x) => `<span class="chip st-${st[x.id].status}" style="margin:2px">${esc(x.label)}</span>`).join(' ')}</p>` : '<p class="pmute">None yet. A skill shows here after several answers without help on different days.</p>'}
    <h3>Worth more practice</h3>${practice.length ? `<ul>${practice.map((id) => { const g = GAMES.find((m) => (m.skills || []).includes(id)); return `<li>${esc(SKILL_MAP[id]?.label || id)}${g ? ` <span class="pmute">(try: ${esc(g.title)})</span>` : ''}</li>`; }).join('')}</ul>` : '<p class="pmute">Nothing stands out right now.</p>'}
    <p class="pmute">This is not a test or a diagnosis, and it does not compare your child with anyone else.</p></div>`;
}
function favoritesCard(w) {
  const since = Date.now() - 7 * 864e5;
  const chars = { ...w.chars }; const acts = {};
  progress.plays().filter((p) => p.t >= since).forEach((p) => { const m = playById(p.game); if (!m) return; chars[m.host] = (chars[m.host] || 0) + 1; acts[m.id] = (acts[m.id] || 0) + 1; });
  const favs = progress.favorites().map((id) => allEpisodes().find((e) => e.id === id)?.title).filter(Boolean).map(T);
  const topC = Object.entries(chars).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => CHARACTERS[c]?.full).filter(Boolean);
  const topA = Object.entries(acts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => playById(id).title);
  if (!topC.length && !topA.length && !favs.length) return '';
  return `<div class="pcard"><h2>Favorites</h2>${topC.length ? `<p><b>Characters:</b> ${topC.map(esc).join(', ')}</p>` : ''}${topA.length ? `<p><b>Playground activities:</b> ${topA.map(esc).join(', ')}</p>` : ''}${favs.length ? `<p><b>Hearted stories:</b> ${favs.map(esc).join(', ')}</p>` : ''}</div>`;
}

function weeklyText(w, st, struggles, favChars) {
  if (!w.seconds && !w.responses) return '<p class="pmute">No story time yet this week.</p>';
  const strong = Object.entries(w.bySkill).filter(([, v]) => v.ind >= 2).map(([k]) => SKILL_MAP[k]?.label).filter(Boolean);
  const helped = Object.entries(w.bySkill).filter(([, v]) => v.guided >= 1).map(([k]) => SKILL_MAP[k]?.label).filter(Boolean);
  return `<p>${esc(app.name)} spent about <b>${mins(w.seconds)} minutes</b> with stories on <b>${w.days}</b> day(s) and finished <b>${w.completed}</b> stor${w.completed === 1 ? 'y' : 'ies'}.</p>
    ${strong.length ? `<p><b>Answered without help:</b> ${strong.map(esc).join(', ')}.</p>` : ''}
    ${helped.length ? `<p><b>Needed some help with:</b> ${helped.map(esc).join(', ')}.</p>` : ''}
    ${struggles.length ? `<p><b>Worth practicing together:</b> ${struggles.map((s) => esc(SKILL_MAP[s]?.label)).join(', ')} (several guided answers recently).</p>` : ''}
    ${favChars.length ? `<p><b>Favorite characters this week:</b> ${favChars.map(esc).join(', ')}.</p>` : ''}`;
}

function preview(ep) {
  document.querySelector('.parent')?.remove();
  audio.unlock();
  playEpisodePreview(ep);
}
function playEpisodePreview(ep) {
  // Previews run in story-only mode so no observations are recorded.
  import('./engine/player.js').then(({ Player }) => {
    const host = document.getElementById('app'); host.innerHTML = '';
    const d = document.createElement('div'); host.append(d);
    const s = app.settings;
    const back = () => { host.innerHTML = ''; openParent(ep.generator ? 'studio' : 'stories'); };
    const pl = new Player(d, ep, { childName: app.name, avatar: app.avatar, mode: 'story', subtitles: true, arabic: s.arabic, onExit: back, onComplete: back });
    pl.play(0);
  });
}
