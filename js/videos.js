// My Videos: YouTube videos a grown-up has approved, played safely inside the app.
//
// Grown-up side (Parent area > Videos tab):
//   - paste YouTube channel links (or single video / playlist links)
//   - with the parent's own free YouTube Data API key (stored only on this device), the app reads each
//     channel's recent uploads and PICKS suggestions: embeddable, public, not live, not a Short, not age-restricted,
//     within the parent's length limit, "made for kids" first, no scary words in the title
//   - nothing reaches the child until the parent approves it (one by one, or "approve all suggested")
//   - without a key, single video links can still be added by hand
// Child side (home tile "My Videos"):
//   - a shelf of approved videos only; the player waits for a tap (no autoplay), never plays the next video,
//     closes itself just before YouTube's end screen (so no suggested videos), and taps cannot reach YouTube
//     links that would leave the app. The daily time limit applies. Uses youtube-nocookie.com.
import { PICKS_VERSION, PICK_CHANNELS, PICK_VIDEOS } from './video-picks.js';
import { el, store, today } from './util.js';
import { audio } from './audio.js';
import { icon } from './engine/player.js';
import { app, home, say, toast, limitReached, restScreenFor } from './app.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const API = 'https://www.googleapis.com/youtube/v3/';
const BLOCK = /\b(scary|horror|creepy|scream|zombie|monster attack|kill|killer|blood|gun|guns|weapon|war|fight|prank|nightmare|ghost|haunted|demon|dead|death|knife|violent|explicit|18\+|challenge)\b/i;
const PER_CHANNEL = 12;

// ---------- storage ----------
const DEF = { channels: [], videos: {}, opts: { maxMin: 15, kidsOnly: true } };
// add the family's starter picks once; anything a grown-up removes later stays removed
function seedPicks(d) {
  if ((d.seeded || 0) >= PICKS_VERSION) return false;
  d.channels = d.channels || []; d.videos = d.videos || {};
  for (const c of PICK_CHANNELS) if (!d.channels.find((x) => x.id === c.id)) d.channels.push({ ...c, thumb: '', added: Date.now() });
  const now = Date.now();
  for (const v of PICK_VIDEOS) if (!d.videos[v.id]) d.videos[v.id] = { id: v.id, ch: v.ch, chTitle: v.chTitle, title: v.title, thumb: thumbOf(v.id), dur: v.dur, kids: true, pub: new Date(now - v.order * 60000).toISOString(), status: 'approved', why: [], found: now, starter: true };
  d.seeded = PICKS_VERSION; return true;
}
export const yt = {
  get() { const d = store.get('yt', null) || {}; if (seedPicks(d)) store.set('yt', d); return { ...DEF, ...d, opts: { ...DEF.opts, ...(d.opts || {}) } }; },
  set(d) { store.set('yt', d); },
  key() { return store.get('ytKey', ''); },
  approved() { const d = this.get(); return Object.values(d.videos).filter((v) => v.status === 'approved').sort((a, b) => (b.pub || '').localeCompare(a.pub || '')); },
  watches() { return store.get('vwatch', []); },
  // one entry per viewing, updated while it plays so the daily limit sees time as it is spent
  logWatch(e) { const w = this.watches(); const i = w.findIndex((x) => x.k === e.k); const row = { ...(i >= 0 ? w[i] : { t: Date.now(), d: today() }), ...e }; if (i >= 0) w[i] = row; else w.push(row); store.set('vwatch', w.slice(-2000)); },
};

// ---------- link parsing ----------
export function parseLink(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^@[\w.-]+$/.test(s)) return { type: 'handle', value: s };
  let u;
  try { u = new URL(/^https?:/i.test(s) ? s : 'https://' + s.replace(/^\/+/, '')); } catch { return /^@[\w.-]+$/.test(s) ? { type: 'handle', value: s } : null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  if (host === 'youtu.be') { const id = u.pathname.slice(1, 12); return /^[\w-]{11}$/.test(id) ? { type: 'video', value: id } : null; }
  if (!/(^|\.)youtube(-nocookie)?\.com$/.test(host)) return null;
  const p = u.pathname.split('/').filter(Boolean);
  if (u.searchParams.get('v') && /^[\w-]{11}$/.test(u.searchParams.get('v'))) return { type: 'video', value: u.searchParams.get('v') };
  if (['shorts', 'embed', 'live', 'v'].includes(p[0]) && /^[\w-]{11}$/.test(p[1] || '')) return { type: 'video', value: p[1] };
  if (u.searchParams.get('list')) return { type: 'playlist', value: u.searchParams.get('list') };
  if (p[0] && p[0].startsWith('@')) return { type: 'handle', value: decodeURIComponent(p[0]) };
  if (p[0] === 'channel' && /^UC[\w-]{22}$/.test(p[1] || '')) return { type: 'channel', value: p[1] };
  if (p[0] === 'user' && p[1]) return { type: 'user', value: p[1] };
  if (p[0] === 'c' && p[1]) return { type: 'search', value: decodeURIComponent(p[1]) };
  if (p.length === 1 && !['watch', 'results', 'feed', 'playlist'].includes(p[0])) return { type: 'search', value: decodeURIComponent(p[0]) };
  return null;
}

export const parseDuration = (iso) => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const thumbOf = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

// ---------- YouTube Data API (parent's key) ----------
async function api(path, params) {
  const key = yt.key(); if (!key) throw new Error('Add a YouTube API key first.');
  const q = new URLSearchParams({ ...params, key });
  const r = await fetch(`${API}${path}?${q}`);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message?.replace(/<[^>]+>/g, '') || `YouTube said ${r.status}`);
  return j;
}
async function resolveChannel(link) {
  const part = 'snippet,contentDetails';
  let j;
  if (link.type === 'channel') j = await api('channels', { part, id: link.value });
  else if (link.type === 'handle') j = await api('channels', { part, forHandle: link.value });
  else if (link.type === 'user') j = await api('channels', { part, forUsername: link.value });
  else { const s = await api('search', { part: 'snippet', type: 'channel', q: link.value, maxResults: 1 }); const id = s.items?.[0]?.snippet?.channelId; if (!id) throw new Error('No channel found for that link.'); j = await api('channels', { part, id }); }
  const c = j.items?.[0]; if (!c) throw new Error('No channel found for that link.');
  return { id: c.id, title: c.snippet.title, thumb: c.snippet.thumbnails?.default?.url || '', uploads: c.contentDetails.relatedPlaylists.uploads };
}
async function playlistVideoIds(listId, max = 100) {
  const ids = []; let pageToken;
  do { const j = await api('playlistItems', { part: 'contentDetails', playlistId: listId, maxResults: 50, ...(pageToken ? { pageToken } : {}) }); ids.push(...(j.items || []).map((i) => i.contentDetails.videoId)); pageToken = j.nextPageToken; } while (pageToken && ids.length < max);
  return ids.slice(0, max);
}
async function videoDetails(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) { const j = await api('videos', { part: 'snippet,contentDetails,status', id: ids.slice(i, i + 50).join(',') }); out.push(...(j.items || [])); }
  return out;
}
// turns API items into stored videos, and decides which are safe to suggest
export function judge(item, opts) {
  const dur = parseDuration(item.contentDetails?.duration);
  const sn = item.snippet || {}, st = item.status || {};
  const v = { id: item.id, ch: sn.channelId, chTitle: sn.channelTitle, title: sn.title || 'Video', thumb: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || thumbOf(item.id), dur, kids: st.madeForKids === true, pub: sn.publishedAt || '' };
  const why = [];
  if (st.embeddable === false) why.push('cannot be played outside YouTube');
  if (st.privacyStatus && st.privacyStatus !== 'public') why.push('not public');
  if (sn.liveBroadcastContent && sn.liveBroadcastContent !== 'none') why.push('live stream');
  if (item.contentDetails?.contentRating?.ytRating === 'ytAgeRestricted') why.push('age-restricted');
  if (dur && dur <= 60) why.push('a Short');
  if (dur > opts.maxMin * 60) why.push(`longer than ${opts.maxMin} minutes`);
  if (BLOCK.test(`${sn.title} ${(sn.tags || []).join(' ')}`)) why.push('title has a word on the scary list');
  if (opts.kidsOnly && st.madeForKids === false) why.push('not marked "made for kids"');
  v.why = why;
  v.score = (v.kids ? 3 : 0) + (dur >= 120 && dur <= 600 ? 2 : dur <= 900 ? 1 : 0) - Math.min(2, (Date.now() - Date.parse(v.pub || 0)) / (365 * 864e5));
  return v;
}
function merge(d, judged, perChannel = PER_CHANNEL) {
  const ok = judged.filter((v) => !v.why.length).sort((a, b) => b.score - a.score);
  const pick = new Set(ok.slice(0, perChannel).map((v) => v.id));
  for (const v of judged) {
    const old = d.videos[v.id];
    const status = old && ['approved', 'hidden'].includes(old.status) ? old.status : v.why.length ? 'skipped' : pick.has(v.id) ? 'suggested' : 'more';
    d.videos[v.id] = { ...old, ...v, status, found: old?.found || Date.now() };
  }
  return pick.size;
}
export async function addLink(raw) {
  const link = parseLink(raw);
  if (!link) throw new Error('That does not look like a YouTube channel or video link.');
  const d = yt.get();
  if (link.type === 'video') {
    if (yt.key()) { const [item] = await videoDetails([link.value]); if (!item) throw new Error('That video was not found.'); const v = judge(item, { ...d.opts, kidsOnly: false, maxMin: 600 }); d.videos[v.id] = { ...v, status: v.why.includes('cannot be played outside YouTube') ? 'skipped' : 'suggested', found: Date.now(), manual: true }; yt.set(d); return v.why.length ? `Added, but note: ${v.why.join(', ')}.` : `Added “${v.title}”. Approve it to show it.`; }
    const title = prompt('Name for this video (shown to your child):', 'Video') || 'Video';
    d.videos[link.value] = { id: link.value, title, thumb: thumbOf(link.value), dur: 0, status: 'suggested', found: Date.now(), manual: true, chTitle: 'Added by hand', why: [] }; yt.set(d); return 'Video added. Approve it to show it.';
  }
  if (link.type === 'playlist') {
    const ids = await playlistVideoIds(link.value, 100); const judged = (await videoDetails(ids)).map((i) => judge(i, d.opts));
    const n = merge(d, judged, 30); yt.set(d); return `Playlist read: ${judged.length} videos, ${n} suggested.`;
  }
  const c = await resolveChannel(link);
  if (!d.channels.find((x) => x.id === c.id)) d.channels.push({ ...c, url: raw.trim(), added: Date.now() });
  yt.set(d);
  return refreshChannel(c.id);
}
export async function refreshChannel(id) {
  const d = yt.get(); const c = d.channels.find((x) => x.id === id); if (!c) return '';
  const judged = (await videoDetails(await playlistVideoIds(c.uploads, 100))).map((i) => judge(i, d.opts));
  const n = merge(d, judged); c.checked = Date.now(); yt.set(d);
  return `${c.title}: ${judged.length} recent videos read, ${n} picked as suggestions.`;
}

// ---------- parent tab ----------
export function videosTab(b, show) {
  const d = yt.get(), key = yt.key();
  const vids = Object.values(d.videos);
  const by = (s) => vids.filter((v) => v.status === s);
  const card = (v) => `<div class="vcard ${v.status}" data-id="${esc(v.id)}">
      <img src="${esc(v.thumb)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
      <div class="vinfo"><b>${esc(v.title)}</b><span class="pmute">${esc(v.chTitle || '')}${v.dur ? ` · ${fmt(v.dur)}` : ''}${v.kids ? ' · made for kids' : ''}</span>
        ${v.why?.length ? `<span class="pmute">Not suggested: ${esc(v.why.join(', '))}</span>` : ''}
        <a class="pmute" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">Preview on YouTube</a></div>
      <div class="vact">${v.status === 'approved' ? '<button class="pbtn sec" data-a="hide">Remove</button>' : '<button class="pbtn" data-a="approve">Approve</button>'}${['suggested', 'more'].includes(v.status) ? '<button class="pbtn sec" data-a="hide">Not this</button>' : ''}</div></div>`;
  const list = (arr, empty) => (arr.length ? `<div class="vlist">${arr.map(card).join('')}</div>` : `<p class="pmute">${empty}</p>`);
  b.innerHTML = `
    <div class="pcard"><h2>My Videos</h2>
      <p>Add the YouTube channels you like. The app reads each channel's recent videos and picks suggestions. <b>Your child sees only the videos you approve.</b></p>
      <div class="prow"><input id="vlink" class="pinput" placeholder="Paste a channel link, e.g. youtube.com/@channelname" style="flex:1;min-width:220px"><button class="pbtn" id="vadd">Add</button></div>
      <p class="pmute" id="vstatus">${key ? 'Channel links, playlist links and single video links all work.' : 'Without a YouTube key you can add single video links. Add a key below to add whole channels and get picks.'}</p>
      <label class="toggle"><span>Show “My Videos” on the home screen</span><input type="checkbox" id="vshow" ${app.settings.videos !== false ? 'checked' : ''}></label></div>
    <div class="pcard"><h2>Waiting for you (${by('suggested').length})</h2>
      ${by('suggested').length ? '<div class="prow"><button class="pbtn" id="vall">Approve all suggested</button></div>' : ''}
      ${list(by('suggested'), 'No suggestions waiting. Add a channel, or press “Check for new videos”.')}</div>
    <div class="pcard"><h2>Approved: your child can watch (${by('approved').length})</h2>${list(by('approved'), 'Nothing approved yet.')}</div>
    <div class="pcard"><h2>Channels (${d.channels.length})</h2>
      ${d.channels.length ? `<table class="table">${d.channels.map((c) => `<tr><td><b>${esc(c.title)}</b><br><span class="pmute">${c.checked ? 'checked ' + new Date(c.checked).toLocaleDateString() : ''} · ${vids.filter((v) => v.ch === c.id && v.status === 'approved').length} approved</span></td><td style="text-align:right"><button class="pbtn sec" data-ch="${esc(c.id)}" data-ca="refresh">Check for new videos</button> <button class="pbtn sec" data-ch="${esc(c.id)}" data-ca="del">Remove</button></td></tr>`).join('')}</table>` : '<p class="pmute">No channels yet.</p>'}</div>
    <div class="pcard"><h2>How picks are made</h2>
      <p>A video is suggested only if it can be played outside YouTube, is public, is not live, is not a Short, is not age-restricted, is no longer than your limit, and has none of these words in its title: scary, horror, creepy, zombie, ghost, fight, prank, gun and similar. “Made for kids” videos come first. Up to ${PER_CHANNEL} per channel are suggested; the rest are under “More from your channels”. These are simple checks, not a review: please watch or skim before approving.</p>
      <div class="prow"><label>Longest video <select id="vmax">${[5, 10, 15, 20, 30].map((m) => `<option value="${m}" ${d.opts.maxMin === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></label>
      <label class="toggle" style="flex:1"><span>Only “made for kids” videos</span><input type="checkbox" id="vkids" ${d.opts.kidsOnly ? 'checked' : ''}></label></div>
      <p class="pmute">Changes apply the next time a channel is checked.</p></div>
    <div class="pcard"><h2>YouTube API key</h2>
      <p>Reading whole channels needs a free YouTube Data API key. It is stored only on this device and sent only to Google. To get one: open console.cloud.google.com, create a project, enable “YouTube Data API v3”, then Credentials → Create credentials → API key. The free daily allowance is far more than a family needs.</p>
      <div class="prow"><input id="vkey" class="pinput" type="password" placeholder="Paste API key" value="${key ? '••••••••' + esc(key.slice(-4)) : ''}" style="flex:1"><button class="pbtn" id="vsavekey">Save key</button>${key ? '<button class="pbtn sec" id="vdelkey">Remove key</button>' : ''}</div></div>
    <details class="pcard"><summary><b>More from your channels (${by('more').length})</b></summary>${list(by('more'), 'Nothing else.')}</details>
    <details class="pcard"><summary><b>Not suggested (${by('skipped').length}) and removed (${by('hidden').length})</b></summary>${list([...by('skipped'), ...by('hidden')], 'Nothing here.')}</details>
    <div class="pcard"><h2>Privacy</h2><p class="pmute">Videos play from YouTube using its privacy-enhanced mode (youtube-nocookie.com). YouTube (Google) can still see that a video was played from this device. The app sends nothing about your child to YouTube. Watching time counts toward the daily limit and appears in the Overview.</p></div>`;
  const status = b.querySelector('#vstatus');
  const busy = async (msg, fn) => { status.textContent = msg; b.querySelectorAll('button').forEach((x) => (x.disabled = true)); try { const r = await fn(); toast(r || 'Done'); show('videos'); } catch (e) { status.textContent = String(e.message || e); b.querySelectorAll('button').forEach((x) => (x.disabled = false)); } };
  b.querySelector('#vadd').onclick = () => { const v = b.querySelector('#vlink').value; busy('Reading YouTube…', () => addLink(v)); };
  b.querySelector('#vlink').onkeydown = (e) => { if (e.key === 'Enter') b.querySelector('#vadd').click(); };
  b.querySelector('#vshow').onchange = (e) => { store.set('settings', { ...store.get('settings', {}), videos: e.target.checked }); toast(e.target.checked ? 'Shown on home' : 'Hidden from home'); };
  b.querySelector('#vall')?.addEventListener('click', () => { const x = yt.get(); Object.values(x.videos).forEach((v) => { if (v.status === 'suggested') v.status = 'approved'; }); yt.set(x); toast('Approved'); show('videos'); });
  b.querySelector('#vmax').onchange = (e) => { const x = yt.get(); x.opts.maxMin = +e.target.value; yt.set(x); };
  b.querySelector('#vkids').onchange = (e) => { const x = yt.get(); x.opts.kidsOnly = e.target.checked; yt.set(x); };
  b.querySelector('#vsavekey').onclick = () => { const v = b.querySelector('#vkey').value.trim(); if (v && !v.startsWith('•')) { store.set('ytKey', v); toast('Key saved on this device'); show('videos'); } };
  b.querySelector('#vdelkey')?.addEventListener('click', () => { store.del('ytKey'); toast('Key removed'); show('videos'); });
  b.querySelectorAll('.vcard button').forEach((btn) => (btn.onclick = () => {
    const id = btn.closest('.vcard').dataset.id; const x = yt.get(); const v = x.videos[id]; if (!v) return;
    v.status = btn.dataset.a === 'approve' ? 'approved' : 'hidden'; yt.set(x); show('videos');
  }));
  b.querySelectorAll('[data-ca]').forEach((btn) => (btn.onclick = () => {
    const id = btn.dataset.ch;
    if (btn.dataset.ca === 'refresh') return busy('Checking for new videos…', () => refreshChannel(id));
    if (!confirm('Remove this channel and its videos (approved ones too)?')) return;
    const x = yt.get(); x.channels = x.channels.filter((c) => c.id !== id); Object.keys(x.videos).forEach((k) => { if (x.videos[k].ch === id) delete x.videos[k]; }); yt.set(x); show('videos');
  }));
}

// ---------- child side ----------
export const hasVideos = () => app.settings.videos !== false && yt.approved().length > 0;

export function openVideos(back = home) {
  audio.playTheme('main');
  const vids = yt.approved();
  const groups = {}; vids.forEach((v) => (groups[v.chTitle || 'Videos'] ||= []).push(v));
  const s = el('div', { class: 'home screen videos' });
  s.innerHTML = `<div class="shelf-head"><button class="roundbtn back" aria-label="Back">${icon('back')}</button><h1>My Videos</h1><button class="roundbtn hear" aria-label="Hear it">${icon('speaker')}</button></div>
    <div class="wrap">${navigator.onLine === false ? '<p class="voff">Videos need the internet. Stories and games still work!</p>' : ''}
    ${Object.entries(groups).map(([ch, list]) => `<h2 class="vgroup">${esc(ch)}</h2><div class="vshelf">${list.map((v) => `<button class="vtile" data-id="${esc(v.id)}" aria-label="${esc(v.title)}">
      <div class="vthumb"><img src="${esc(v.thumb)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span class="playdot">${icon('play')}</span>${v.dur ? `<i>${fmt(v.dur)}</i>` : ''}</div>
      <span>${esc(v.title)}</span></button>`).join('')}</div>`).join('')}</div>`;
  const root = document.getElementById('app'); root.innerHTML = ''; root.append(s);
  say('Here are your videos, {name}! Tap one to watch.', 'twinkle');
  s.querySelector('.hear').onclick = () => say('Here are your videos, {name}! Tap one to watch.', 'twinkle');
  s.querySelector('.back').onclick = () => { audio.stopSpeech(); back(); };
  s.querySelectorAll('.vtile').forEach((t) => (t.onclick = () => { audio.stopSpeech(); playVideo(yt.get().videos[t.dataset.id], () => openVideos(back)); }));
}

let apiReady;
function loadPlayerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return (apiReady ||= new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => { apiReady = null; rej(new Error('offline')); };
    document.head.append(sc);
    setTimeout(() => { if (!window.YT?.Player) { apiReady = null; rej(new Error('timeout')); } }, 15000);
  }));
}

export function playVideo(v, back) {
  if (!v) return back();
  if (limitReached()) return restScreenFor(back);
  audio.stopMusic(0.3); audio.stopSpeech();
  // Browsers (iPhones especially) only start a video with sound when the tap lands inside the YouTube player.
  // So while the video is not playing, a tap in the middle of the picture goes straight to YouTube's own play
  // button, and the edges (where YouTube shows its title link and logo) are blocked. While it plays, the whole
  // picture is covered: a tap pauses it, and nothing can open YouTube or leave the app.
  const s = el('div', { class: 'vplayer' });
  s.innerHTML = `<div class="vp-top"><button class="gb vp-close" aria-label="Back">${icon('back')}</button><b class="vp-title">${esc(v.title)}</b></div>
    <div class="vp-stage"><div class="vp-frame">
        <div id="vp-yt"></div>
        <div class="vp-edges" aria-hidden="true"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i></div>
        <div class="vp-shield" aria-hidden="true"></div>
        <div class="vp-cover" aria-hidden="true"><img src="${esc(v.thumb)}" alt="" onerror="this.style.visibility='hidden'"><span class="vp-big">${icon('play')}</span></div>
      </div>
      <p class="vp-msg">Tap the picture to start!</p>
      <div class="vp-endwrap"></div></div>
    <div class="vp-bar"><button class="gb vp-restart" aria-label="Start again">${icon('replay')}</button><button class="gb vp-toggle" aria-label="Play">${icon('play')}</button><div class="vp-prog"><i></i></div><span class="vp-time">0:00</span></div>`;
  document.body.append(s);
  const frame = s.querySelector('.vp-frame'), msg = s.querySelector('.vp-msg'), toggle = s.querySelector('.vp-toggle'), bar = s.querySelector('.vp-prog i'), time = s.querySelector('.vp-time'), endWrap = s.querySelector('.vp-endwrap');
  let player = null, ready = false, timer = null, watched = 0, lastTick = 0, finished = false, closed = false, started = false, viewKey = Date.now(), saved = 0;
  const log = (completed) => { if (watched > 2) { yt.logWatch({ k: viewKey, id: v.id, ch: v.ch, seconds: Math.round(watched), completed }); saved = watched; } };
  const close = (to = back) => { if (closed) return; closed = true; clearInterval(timer); log(finished); try { player?.destroy(); } catch {} s.remove(); delete window.__vp; audio.playTheme('main'); to(); };
  const setPlaying = (on) => {
    toggle.innerHTML = icon(on ? 'pause' : 'play'); toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
    frame.classList.toggle('playing', on);
    if (on) { started = true; msg.textContent = ''; } else if (!finished && ready) msg.textContent = started ? 'Tap the picture to keep watching!' : 'Tap the picture to start!';
  };
  const endCard = () => {
    finished = true; try { player.pauseVideo(); } catch {}
    log(true); setPlaying(false); msg.textContent = '';
    endWrap.innerHTML = `<div class="vp-end"><h2>The end!</h2><div class="g-end-row"><button class="btn-big vp-again">${icon('replay')} Again</button><button class="btn-big vp-more">${icon('home')} My videos</button></div></div>`;
    endWrap.classList.add('on');
    say('That was fun! Watch it again, or choose another one.', 'twinkle');
    endWrap.querySelector('.vp-again').onclick = () => { finished = false; viewKey = Date.now(); watched = 0; saved = 0; endWrap.classList.remove('on'); endWrap.innerHTML = ''; try { player.seekTo(0, true); player.playVideo(); } catch {} };
    endWrap.querySelector('.vp-more').onclick = () => close();
  };
  // The bar's play button works once the video has been started by a tap on the picture.
  const play = () => {
    if (!ready) { msg.textContent = 'Getting the video ready…'; return; }
    if (limitReached()) return close(() => restScreenFor(back));
    try { player.playVideo(); } catch {}
    setTimeout(() => { if (!closed && ![1, 3].includes(player.getPlayerState?.())) msg.textContent = 'Tap the picture to start!'; }, 1500);
  };
  s.querySelector('.vp-close').onclick = () => close();
  toggle.onclick = () => { if (!ready) return play(); const st = player.getPlayerState(); if (st === 1 || st === 3) player.pauseVideo(); else play(); };
  s.querySelector('.vp-shield').onclick = () => { if (ready) player.pauseVideo(); };
  s.querySelector('.vp-restart').onclick = () => { if (ready) { player.seekTo(0, true); play(); } };
  if (navigator.onLine === false) { msg.textContent = 'Videos need the internet. Let’s play a game instead!'; return; }
  msg.textContent = 'Getting the video ready…';
  loadPlayerApi().then((YT) => {
    if (closed) return;
    player = new YT.Player('vp-yt', {
      host: 'https://www.youtube-nocookie.com', videoId: v.id, width: '100%', height: '100%',
      playerVars: { autoplay: 0, controls: 0, rel: 0, fs: 0, disablekb: 1, iv_load_policy: 3, modestbranding: 1, playsinline: 1, cc_load_policy: 0, origin: location.origin },
      events: {
        onReady: () => { ready = true; msg.textContent = 'Tap the picture to start!'; if (location.hostname === 'localhost') window.__vp = player; },
        onStateChange: (e) => {
          if (e.data === 1 || e.data === 3) { if (limitReached()) { player.pauseVideo(); return close(() => restScreenFor(back)); } setPlaying(true); }
          else if (e.data === 2 || e.data === -1 || e.data === 5) setPlaying(false);
          if (e.data === 0 && !finished) endCard();
        },
        onError: () => { msg.textContent = 'This video can’t play here. Ask a grown-up to pick another one.'; },
      },
    });
    timer = setInterval(() => {
      if (!ready || closed) return;
      const now = performance.now();
      const st = player.getPlayerState?.();
      if (st === 1) { if (lastTick) watched += (now - lastTick) / 1000; if (watched - saved >= 5) log(false); if (limitReached()) { player.pauseVideo(); return close(() => restScreenFor(back)); } }
      lastTick = st === 1 ? now : 0;
      const d = player.getDuration?.() || 0, t = player.getCurrentTime?.() || 0;
      if (d) { bar.style.width = `${Math.min(100, (100 * t) / d)}%`; time.textContent = `${fmt(t)} / ${fmt(d)}`; }
      if (d && st === 1 && d - t < 1.5 && !finished) endCard(); // stop before YouTube's end screen of suggestions
    }, 300);
  }).catch(() => { msg.textContent = 'Videos need the internet. Let’s play a game instead!'; });
}

// minutes watched this week, for the parent overview
export function videoWeek() { const since = Date.now() - 7 * 864e5; const w = yt.watches().filter((x) => x.t >= since); return { secs: w.reduce((a, x) => a + (x.seconds || 0), 0), n: w.length, done: w.filter((x) => x.completed).length }; }
