// Episode player: turns structured episode data into animated, voiced, interactive scenes.
import { audio } from '../audio.js';
import { CHARACTERS, NARRATOR, drawCharacter } from '../art/characters.js';
import { drawProp } from '../art/props.js';
import { drawEnvironment } from '../art/backgrounds.js';
import { SONGS } from '../content/songs.js';
import { el, sleep, tween, ease, fill, svgNS, rand, pick, clamp } from '../util.js';

const PRAISE = ['Yes! Wonderful, {name}!', 'You did it, {name}!', 'Hooray! That is right!', 'Great listening, {name}!', 'Super job!', 'Yes! You are so clever!', 'That is it! Well done!'];
const RETRY = ['Hmm, not that one. Let us try again!', 'Good try! Listen again.', 'Almost! Try another one.'];
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

export function renderThumb(ep, avatarCfg, wide = false) {
  const t = ep.thumb || {};
  const cast = (t.cast || ep.cast || []).slice(0, 3);
  const xs = cast.length === 1 ? [600] : cast.length === 2 ? [470, 760] : [380, 620, 860];
  return `<svg viewBox="${wide ? '0 250 1200 620' : '150 180 900 640'}" preserveAspectRatio="${wide ? 'xMidYMax' : 'xMidYMid'} slice" class="thumb-svg" aria-hidden="true">
    ${drawEnvironment(t.env || ep.scenes?.[0]?.env || 'castle', t.envOpts || ep.scenes?.[0]?.envOpts || {})}
    ${(t.props || []).map((p) => `<g transform="translate(${p.x} ${p.y}) scale(${p.s || 1})" class="${p.anim || ''}">${drawProp(p.kind, p.opts || {})}</g>`).join('')}
    ${cast.map((id, i) => { const c = CHARACTERS[id]; if (!c) return ''; const s = (c.scale || 0.8) * 1.05; const y = c.float ? 690 : 800;
      return `<g transform="translate(${xs[i]} ${y}) scale(${i === 0 && cast.length > 1 ? -s : s} ${s})"><g class="rig pose-${c.float ? 'float' : 'idle'}" style="--bd:${i * 1.3}s"><g class="bob">${drawCharacter(id, { avatar: avatarCfg })}</g></g></g>`; }).join('')}
  </svg>`;
}

export class Player {
  constructor(root, episode, ctx) {
    this.root = root; this.ep = episode; this.ctx = ctx;
    this.mode = ctx.mode || 'interactive'; // interactive | story | audio
    this.clock = { paused: false, cancelled: false };
    this.actors = new Map(); this.props = new Map(); this.looks = {};
    this.cam = { x: 600, y: 450, z: 1 };
    this.vars = { name: ctx.childName || 'friend' };
    this.build();
  }

  // ---------- DOM ----------
  build() {
    const r = this.root; r.innerHTML = '';
    this.wrap = el('div', { class: 'player' + (this.mode === 'audio' ? ' audio-only' : '') + (this.ctx.calm ? ' calm' : '') });
    this.stageBox = el('div', { class: 'stage-box' });
    this.svg = document.createElementNS(svgNS, 'svg');
    this.svg.setAttribute('class', 'stage');
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    this.world = document.createElementNS(svgNS, 'g'); this.world.setAttribute('class', 'world');
    this.bg = document.createElementNS(svgNS, 'g'); this.bg.setAttribute('class', 'bg');
    this.backL = document.createElementNS(svgNS, 'g');
    this.actorsL = document.createElementNS(svgNS, 'g'); this.actorsL.setAttribute('class', 'actors');
    this.frontL = document.createElementNS(svgNS, 'g');
    this.fxL = document.createElementNS(svgNS, 'g'); this.fxL.setAttribute('class', 'fx');
    this.world.append(this.bg, this.backL, this.actorsL, this.frontL, this.fxL);
    this.svg.append(this.world);
    this.curtain = el('div', { class: 'curtain' });
    this.audioCard = el('div', { class: 'audio-card' }, `<div class="ac-moon"></div><div class="ac-title"></div><div class="ac-sub">Listening mode. The screen can rest. Just listen!</div>`);
    this.stageBox.append(this.svg, this.curtain, this.audioCard);
    this.subs = el('div', { class: 'subs', 'aria-live': 'polite' });
    this.interact = el('div', { class: 'interact' });
    this.controls = el('div', { class: 'pcontrols' }, `
      <button class="pc pc-home" aria-label="Go home">${icon('home')}</button>
      <div class="pc-progress"><div class="pc-bar"></div></div>
      <button class="pc pc-replay" aria-label="Say it again">${icon('replay')}</button>
      <button class="pc pc-slow" aria-label="Slower voices">${icon('turtle')}</button>
      <button class="pc pc-play big" aria-label="Pause">${icon('pause')}</button>`);
    this.wrap.append(this.stageBox, this.subs, this.interact, this.controls);
    r.append(this.wrap);
    this.controls.querySelector('.pc-home').onclick = () => this.exit();
    this.controls.querySelector('.pc-play').onclick = () => this.togglePause();
    this.controls.querySelector('.pc-replay').onclick = () => this.replayLine();
    const slow = this.controls.querySelector('.pc-slow');
    slow.classList.toggle('on', audio.settings.rate < 1);
    slow.onclick = () => { audio.settings.rate = audio.settings.rate < 1 ? 1 : 0.8; slow.classList.toggle('on', audio.settings.rate < 1); this.ctx.onRate && this.ctx.onRate(audio.settings.rate); };
    this.audioCard.querySelector('.ac-title').textContent = this.ep.title;
    this.resize = () => this.fit(); window.addEventListener('resize', this.resize);
    this.vis = () => { if (document.hidden && !this.clock.paused) this.togglePause(); };
    document.addEventListener('visibilitychange', this.vis);
    this.fit();
  }

  fit() {
    const b = this.stageBox.getBoundingClientRect();
    const aspect = b.width / Math.max(1, b.height);
    const W = clamp(900 * aspect, 820, 1700);
    const H = 900;
    this.svg.setAttribute('viewBox', `${600 - W / 2} 0 ${W} ${H}`);
  }

  // ---------- run loop ----------
  async play(startScene = 0) {
    this.started = Date.now();
    const scenes = this.ep.scenes;
    let i = startScene;
    this.totalSteps = scenes.reduce((a, s) => a + s.steps.length, 0);
    this.doneSteps = scenes.slice(0, i).reduce((a, s) => a + s.steps.length, 0);
    try {
      while (i < scenes.length && !this.clock.cancelled) {
        this.sceneIdx = i;
        this.ctx.onScene && this.ctx.onScene(i);
        const next = await this.runScene(scenes[i], i > startScene || startScene > 0);
        if (this.clock.cancelled) break;
        if (next != null) { const j = typeof next === 'number' ? next : scenes.findIndex((s) => s.id === next); i = j >= 0 ? j : i + 1; }
        else if (scenes[i].end) break;
        else i++;
      }
    } catch (e) { if (e !== 'cancel') console.error(e); }
    if (!this.clock.cancelled) {
      audio.stopMusic(1.5);
      await this.irisOut();
      this.cleanup();
      this.ctx.onComplete && this.ctx.onComplete({ seconds: (Date.now() - this.started) / 1000 });
    }
  }

  async runScene(sc, transition) {
    if (transition) await this.irisOut();
    this.bg.innerHTML = drawEnvironment(sc.env, sc.envOpts || {});
    this.backL.innerHTML = ''; this.frontL.innerHTML = ''; this.actorsL.innerHTML = ''; this.fxL.innerHTML = '';
    this.actors.clear(); this.props.clear();
    this.wrap.dataset.env = sc.env;
    for (const [id, p] of Object.entries(sc.cast || {})) this.addActor(id, p);
    for (const p of sc.props || []) this.addProp(p.id, p.kind, p, true);
    const c = sc.cam || { x: 600, y: 450, z: 1 };
    this.cam = { x: c.x ?? 600, y: c.y ?? 450, z: c.z ?? 1 }; this.applyCam();
    if (sc.music !== undefined) { sc.music ? audio.playTheme(sc.music) : audio.stopMusic(); }
    await this.irisIn();
    this.gotoTarget = null;
    for (const step of sc.steps) {
      await this.waitUnpaused();
      if (this.clock.cancelled) throw 'cancel';
      await this.exec(step);
      this.doneSteps++; this.updateProgress();
      if (this.gotoTarget != null) return this.gotoTarget;
    }
    return sc.next ?? null;
  }

  updateProgress() { const b = this.controls.querySelector('.pc-bar'); if (b) b.style.width = Math.min(100, (100 * this.doneSteps) / this.totalSteps) + '%'; }

  async exec(step) {
    const [op, ...a] = step;
    switch (op) {
      case 'n': return this.say(null, a[0], a[1]);
      case 's': return this.say(a[0], a[1], a[2], a[3]);
      case 'move': return this.move(a[0], a[1], a[2], a[3], a[4]);
      case 'enter': return this.enter(a[0], a[1], a[2], a[3]);
      case 'exit': return this.exitActor(a[0], a[1]);
      case 'pose': return this.setPose(a[0], a[1]);
      case 'expr': return this.setExpr(a[0], a[1]);
      case 'face': { const ac = this.actors.get(a[0]); if (ac) { ac.dir = a[1] === 'left' ? -1 : a[1] === 'right' ? 1 : a[1]; this.place(ac); } return; }
      case 'cam': return this.camera(a[0]);
      case 'prop': return this.addProp(a[0], a[1], a[2] || {});
      case 'propMove': return this.moveProp(a[0], a[1], a[2], a[3]);
      case 'propAnim': { const p = this.props.get(a[0]); if (p) p.inner.setAttribute('class', 'pinner ' + (a[1] || '')); return; }
      case 'propSwap': { const p = this.props.get(a[0]); if (p) { p.art.innerHTML = drawProp(a[1], a[2] || {}); this.fx('sparkle', { x: p.x, y: p.y }); audio.sfx('sparkle'); } return; }
      case 'remove': return this.removeProp(a[0], a[1]);
      case 'sfx': audio.sfx(a[0]); return;
      case 'music': a[0] ? audio.playTheme(a[0]) : audio.stopMusic(); return;
      case 'wait': return this.wait(a[0]);
      case 'fx': this.fx(a[0], a[1] || {}); return;
      case 'parallel': return Promise.all(a[0].map((s) => this.exec(s)));
      case 'count': return this.countMoment(a[0]);
      case 'choose': return this.chooseMoment(a[0]);
      case 'find': return this.findMoment(a[0]);
      case 'branch': return this.branchMoment(a[0]);
      case 'song': return this.performSong(a[0], a[1] || {});
      case 'goto': this.gotoTarget = a[0]; return;
      case 'rain': { const ac = this.actors.get(a[0]); if (ac) ac.rig.classList.toggle('raining', a[1] !== false); return; }
      case 'shake': this.stageBox.classList.add('shake'); await this.wait(0.6); this.stageBox.classList.remove('shake'); return;
      case 'night': this.wrap.classList.toggle('dim', a[0] !== false); return;
      case 'cls': { // look classes persist across scenes for the rest of the episode
        const on = a[2] !== false; const set = (this.looks[a[0]] ||= new Set()); on ? set.add(a[1]) : set.delete(a[1]);
        const ac = this.actors.get(a[0]); if (ac) ac.rig.classList.toggle(a[1], on); return; }
      default: console.warn('unknown op', op);
    }
  }

  wait(sec) { return tween(this.clock, sec, () => {}); }
  waitUnpaused() { return new Promise((r) => { const chk = () => (this.clock.cancelled ? r() : !this.clock.paused ? r() : setTimeout(chk, 150)); chk(); }); }

  // ---------- actors ----------
  addActor(id, p = {}) {
    const c = CHARACTERS[id]; if (!c) return;
    const g = document.createElementNS(svgNS, 'g'); g.setAttribute('class', 'actor actor-' + id);
    const rig = document.createElementNS(svgNS, 'g');
    rig.setAttribute('class', 'rig pose-' + (p.pose || (c.float ? 'float' : 'idle')));
    rig.style.setProperty('--bd', (Math.random() * 3).toFixed(2) + 's');
    const bob = document.createElementNS(svgNS, 'g'); bob.setAttribute('class', 'bob');
    bob.innerHTML = drawCharacter(id, { avatar: this.ctx.avatar });
    rig.append(bob); g.append(rig);
    if (p.noCrown) (this.looks[id] ||= new Set()).add('no-crown');
    for (const k of this.looks[id] || []) rig.classList.add(k);
    this.actorsL.append(g);
    const ac = { id, g, rig, x: p.x ?? 600, y: p.y ?? 790, s: (p.s ?? 1) * (c.scale || 0.8), dir: p.dir === 'left' || p.dir === -1 ? -1 : 1, pose: p.pose || (c.float ? 'float' : 'idle') };
    if (p.expr) rig.dataset.expr = p.expr;
    this.actors.set(id, ac); this.place(ac); this.sortActors();
    return ac;
  }
  place(ac) { ac.g.setAttribute('transform', `translate(${ac.x.toFixed(1)} ${ac.y.toFixed(1)}) scale(${(ac.s * ac.dir).toFixed(3)} ${ac.s.toFixed(3)})`); }
  sortActors() { [...this.actors.values()].sort((a, b) => a.y - b.y).forEach((a) => this.actorsL.append(a.g)); }
  setPose(id, pose) {
    const ac = this.actors.get(id); if (!ac) return;
    const c = CHARACTERS[id];
    if (!pose || pose === 'idle') pose = c.float ? 'float' : 'idle';
    ac.pose = pose;
    ac.rig.setAttribute('class', ac.rig.getAttribute('class').replace(/pose-\S+/, 'pose-' + pose));
  }
  setExpr(id, expr) { const ac = this.actors.get(id); if (ac) { if (expr && expr !== 'happy') ac.rig.dataset.expr = expr; else delete ac.rig.dataset.expr; } }
  async move(id, x, y, dur = 1.6, pose) {
    const ac = this.actors.get(id); if (!ac) return;
    const c = CHARACTERS[id];
    const x0 = ac.x, y0 = ac.y, x1 = x ?? x0, y1 = y ?? y0;
    if (Math.abs(x1 - x0) > 4) ac.dir = x1 > x0 ? 1 : -1;
    const prev = ac.pose; this.setPose(id, pose || (c.float ? 'fly' : 'walk'));
    let stepT = 0;
    await tween(this.clock, dur, (t) => { ac.x = x0 + (x1 - x0) * t; ac.y = y0 + (y1 - y0) * t; this.place(ac); if (!c.float && t - stepT > 0.18) { stepT = t; } }, ease.inOut);
    this.sortActors();
    this.setPose(id, prev === 'walk' || prev === 'fly' ? 'idle' : prev);
  }
  async enter(id, side = 'left', x, y) {
    const c = CHARACTERS[id]; if (!c) return;
    const ty = y ?? (c.float ? 640 : 790);
    const sx = side === 'left' ? -350 : side === 'right' ? 1550 : x ?? 600;
    const sy = side === 'top' ? -300 : ty;
    if (!this.actors.get(id)) this.addActor(id, { x: sx, y: sy });
    else { const ac = this.actors.get(id); ac.x = sx; ac.y = sy; this.place(ac); }
    if (c.float || side === 'top') audio.sfx('sparkle');
    await this.move(id, x ?? 600, ty, side === 'top' ? 1.4 : 1.8);
  }
  async exitActor(id, side = 'right') {
    const ac = this.actors.get(id); if (!ac) return;
    await this.move(id, side === 'left' ? -400 : side === 'up' || side === 'top' ? ac.x : 1600, side === 'top' || side === 'up' ? -300 : ac.y, 1.6);
    ac.g.remove(); this.actors.delete(id);
  }

  // ---------- props ----------
  addProp(id, kind, p = {}, instant) {
    const g = document.createElementNS(svgNS, 'g'); g.setAttribute('class', 'prop prop-' + kind);
    const inner = document.createElementNS(svgNS, 'g'); inner.setAttribute('class', 'pinner ' + (p.anim || ''));
    const art = document.createElementNS(svgNS, 'g'); art.innerHTML = drawProp(kind, p.opts || {});
    const enterG = document.createElementNS(svgNS, 'g'); enterG.setAttribute('class', 'pin-enter');
    inner.append(art); enterG.append(inner); g.append(enterG);
    (p.front ? this.frontL : this.backL).append(g);
    const pr = { id, kind, g, inner, art, x: p.x ?? 600, y: p.y ?? 450, s: p.s ?? 1 };
    if (id) { if (this.props.has(id)) this.props.get(id).g.remove(); this.props.set(id, pr); }
    this.placeProp(pr);
    if (!instant) {
      const how = p.enter || 'pop';
      if (how === 'pop') { audio.sfx('pop'); g.classList.add('pop-in'); }
      else if (how === 'drop') { const y1 = pr.y; pr.y = -150; this.placeProp(pr); audio.sfx('whoosh'); return tween(this.clock, 0.9, (t) => { pr.y = -150 + (y1 + 150) * t; this.placeProp(pr); }, ease.back); }
      else if (how === 'magic') { audio.sfx('magic'); this.fx('sparkle', { x: pr.x, y: pr.y }); g.classList.add('pop-in'); }
      else if (how === 'grow') { audio.sfx('grow'); g.classList.add('grow-in'); }
      else g.classList.add('fade-in');
    }
    return pr;
  }
  placeProp(p) { p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.s})`); }
  moveProp(id, x, y, dur = 1) { const p = this.props.get(id); if (!p) return; const x0 = p.x, y0 = p.y; return tween(this.clock, dur, (t) => { p.x = x0 + ((x ?? x0) - x0) * t; p.y = y0 + ((y ?? y0) - y0) * t; this.placeProp(p); }); }
  async removeProp(id, how = 'pop') {
    const p = this.props.get(id); if (!p) return;
    if (how === 'none') { p.g.remove(); this.props.delete(id); return; }
    p.g.classList.add('pop-out'); await sleep(350); p.g.remove(); this.props.delete(id);
  }

  // ---------- camera & effects ----------
  applyCam() { const { x, y, z } = this.cam; this.world.setAttribute('transform', `translate(600 450) scale(${z}) translate(${-x} ${-y})`); }
  camera({ x, y, z, dur = 2 }) {
    const a = { ...this.cam }, b = { x: x ?? a.x, y: y ?? a.y, z: z ?? a.z };
    return tween(this.clock, dur, (t) => { this.cam = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }; this.applyCam(); });
  }
  fx(kind, { x = 600, y = 400, n } = {}) {
    const g = document.createElementNS(svgNS, 'g'); g.setAttribute('class', 'burst burst-' + kind);
    const count = n || (kind === 'confetti' ? 40 : 14);
    let html = '';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand(-0.2, 0.2), d = rand(80, kind === 'confetti' ? 420 : 200);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d - (kind === 'confetti' ? 120 : 0);
      const col = pick(['#ff9fc4', '#ffd65a', '#c9a7f5', '#8cc8ff', '#8fe3b0', '#ffb27a']);
      const shape = kind === 'hearts' ? `<path d="M0 8 C-14 -2 -6 -12 0 -5 C6 -12 14 -2 0 8Z" fill="#ff6fa5"/>`
        : kind === 'confetti' ? `<rect x="-6" y="-3" width="12" height="7" fill="${col}"/>`
        : `<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="${i % 2 ? '#fff6a8' : '#fff'}"/>`;
      html += `<g style="--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;animation-delay:${(i % 5) * 0.03}s" class="particle"><g transform="scale(${rand(0.8, 2).toFixed(2)})">${shape}</g></g>`;
    }
    g.innerHTML = html;
    g.setAttribute('transform', `translate(${x} ${y})`);
    this.fxL.append(g);
    setTimeout(() => g.remove(), 1800);
  }
  irisOut() { this.curtain.classList.remove('open'); this.curtain.classList.add('closed'); return sleep(650); }
  irisIn() { this.curtain.classList.remove('closed'); this.curtain.classList.add('open'); return sleep(500); }

  // ---------- speech ----------
  async say(who, text, expr, pose) {
    const line = fill(text, this.vars);
    const c = who ? CHARACTERS[who] : null;
    const prof = c ? c.voice : NARRATOR.voice;
    const ac = who ? this.actors.get(who) : null;
    if (ac && expr) this.setExpr(who, expr);
    const prevPose = ac && ac.pose;
    if (ac && pose) this.setPose(who, pose);
    this.lastLine = [who, text, expr, pose];
    for (;;) {
      await this.waitUnpaused();
      if (this.clock.cancelled) throw 'cancel';
      this.showSub(c, line);
      const words = this.subs.querySelectorAll('.w');
      this.interrupted = false;
      await audio.speak(line, prof, {
        onStart: () => ac && ac.rig.classList.add('talking'),
        onWord: (i) => { words.forEach((w, k) => w.classList.toggle('on', k === i)); if (ac) { ac.rig.classList.remove('mouth-pop'); void ac.rig.getBBox; ac.rig.classList.add('mouth-pop'); } },
        onEnd: () => ac && ac.rig.classList.remove('talking'),
      });
      if (!this.interrupted) break;
    }
    if (ac && pose) this.setPose(who, prevPose === 'walk' ? 'idle' : prevPose);
    await this.wait(this.ctx.calm ? 0.6 : 0.25);
  }
  showSub(c, text) {
    if (this.ctx.subtitles === false) { this.subs.innerHTML = c ? `<span class="who" style="--c:${c.color}">${c.name}</span>` : ''; return; }
    const words = text.split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
    let gloss = '';
    if (this.ctx.arabic && this.ep.vocab) {
      const hits = this.ep.vocab.filter((v) => v.ar && new RegExp('\\b' + v.w + '\\b', 'i').test(text));
      if (hits.length) gloss = `<div class="gloss">${hits.map((v) => `<span><b>${esc(v.w)}</b> <span dir="rtl" lang="ar">${esc(v.ar)}</span></span>`).join('')}</div>`;
    }
    this.subs.innerHTML = `${c ? `<span class="who" style="--c:${c.color}">${c.name}</span>` : '<span class="who narr">✦</span>'}<span class="line">${words}</span>${gloss}`;
  }
  replayLine() {
    if (this.pendingPrompt) { this.pendingPrompt(); return; }
    if (!this.lastLine || this.clock.paused) return;
    this.interrupted = true; audio.stopSpeech();
  }
  togglePause() {
    this.clock.paused = !this.clock.paused;
    this.wrap.classList.toggle('paused', this.clock.paused);
    const b = this.controls.querySelector('.pc-play');
    b.innerHTML = icon(this.clock.paused ? 'play' : 'pause'); b.setAttribute('aria-label', this.clock.paused ? 'Play' : 'Pause');
    if (this.clock.paused) { this.interrupted = true; audio.stopSpeech(); audio.duck(true); }
    else { audio.resume(); audio.duck(false); }
  }
  exit() {
    this.clock.cancelled = true; this.clock.paused = false;
    audio.stopSpeech(); audio.stopMusic(0.4);
    this.cleanup();
    this.ctx.onExit && this.ctx.onExit({ scene: this.sceneIdx || 0, seconds: (Date.now() - (this.started || Date.now())) / 1000 });
  }
  cleanup() { window.removeEventListener('resize', this.resize); document.removeEventListener('visibilitychange', this.vis); this.interact.innerHTML = ''; }

  // ---------- interactions ----------
  get interactive() { return this.mode === 'interactive'; }
  observe(skill, result, extra = {}) { if (skill && this.interactive) this.ctx.onObservation && this.ctx.onObservation({ skill, result, episode: this.ep.id, ...extra }); }

  async prompt(who, text) {
    this.pendingPrompt = () => { audio.stopSpeech(); audio.speak(fill(text, this.vars), who ? CHARACTERS[who].voice : NARRATOR.voice, {}); };
    // cards are visible while the question is asked, but only become tappable once it has been heard
    this.wrap.classList.add('listening');
    try { await this.say(who, text); } finally { this.wrap.classList.remove('listening'); }
  }
  done() { this.pendingPrompt = null; this.interact.innerHTML = ''; this.wrap.classList.remove('asking'); }

  // Tap N objects; each tap counts aloud.
  async countMoment(o) {
    const who = o.who || null, n = o.n || 3;
    const ids = [];
    const spots = o.spots || spread(n + (o.extra || 0), o.area);
    for (let i = 0; i < spots.length; i++) {
      const id = `cnt${i}`; ids.push(id);
      this.addProp(id, o.kind || 'star', { x: spots[i][0], y: spots[i][1], s: o.s || 0.9, opts: o.opts || {}, anim: 'bob', enter: 'pop' });
      await this.wait(0.12);
    }
    await this.prompt(who, o.prompt);
    let count = 0;
    if (!this.interactive) {
      for (let i = 0; i < n; i++) { await this.tapCountVisual(ids[i], ++count, who); await this.wait(0.5); }
    } else {
      this.wrap.classList.add('asking');
      await new Promise((resolve) => {
        ids.forEach((id) => {
          const p = this.props.get(id);
          p.g.classList.add('tappable');
          const h = async (e) => {
            e.preventDefault();
            if (p.g.classList.contains('counted') || count >= n) return;
            p.g.classList.add('counted'); count++;
            this.tapCountVisual(id, count, who);
            if (count >= n) { ids.forEach((j) => this.props.get(j)?.g.classList.remove('tappable')); setTimeout(resolve, 900); }
          };
          p.g.addEventListener('pointerdown', h);
        });
      });
      this.observe(o.skill || 'math.cc.count-objects', 'independent', { detail: `counted ${n}` });
    }
    this.done();
    await this.wait(0.3);
    if (o.done) await this.say(who, o.done, 'excited', 'cheer');
    if (!o.keep) for (const id of ids) this.removeProp(id);
  }
  async tapCountVisual(id, k, who) {
    const p = this.props.get(id); if (!p) return;
    audio.sfx('tap');
    this.fx('sparkle', { x: p.x, y: p.y, n: 8 });
    const label = document.createElementNS(svgNS, 'g'); label.setAttribute('class', 'count-badge');
    label.innerHTML = `<circle r="30" fill="#fff" stroke="#5a3a5c" stroke-width="4"/><text y="13" text-anchor="middle" font-size="38" font-weight="800" fill="#5a3a5c" font-family="Baloo 2, Nunito, system-ui">${k}</text>`;
    const lw = document.createElementNS(svgNS, 'g'); lw.setAttribute('transform', 'translate(0 -70)'); lw.append(label);
    p.inner.append(lw);
    p.g.classList.add('counted');
    await audio.speak(NUMBER_WORDS[k] || String(k), (who ? CHARACTERS[who] : NARRATOR).voice, {});
  }

  // Pick from big cards.
  async chooseMoment(o) {
    const who = o.who || null;
    const cards = o.options.map((opt, i) => {
      const b = el('button', { class: 'card-opt', 'aria-label': opt.label || `option ${i + 1}` });
      b.innerHTML = `<svg viewBox="-80 -80 160 160">${opt.kind ? drawProp(opt.kind, opt.opts || {}) : ''}${opt.text ? `<text y="${opt.kind ? 70 : 22}" text-anchor="middle" font-size="${opt.kind ? 30 : (String(opt.text).length > 3 ? 44 : 70)}" font-weight="800" fill="#5a3a5c" font-family="Baloo 2, Nunito, system-ui">${esc(opt.text)}</text>` : ''}</svg>`;
      return b;
    });
    const row = el('div', { class: 'cards n' + cards.length }); cards.forEach((c) => row.append(c));
    const ear = el('button', { class: 'ear', 'aria-label': 'Hear the question again' }, icon('ear'));
    this.interact.innerHTML = ''; this.interact.append(ear, row);
    ear.onclick = () => this.pendingPrompt && this.pendingPrompt();
    this.wrap.classList.add('asking', 'cards-up');
    await this.prompt(who, o.prompt);
    const answer = o.answer;
    if (!this.interactive) {
      await this.wait(1.2);
      cards[answer].classList.add('glow');
      await this.wait(0.6);
      cards[answer].classList.add('picked'); audio.sfx('correct');
      this.done(); this.wrap.classList.remove('cards-up');
      if (o.reveal) await this.say(who, o.reveal, 'excited');
      else if (o.praise) await this.say(who, o.praise, 'excited');
      return;
    }
    let misses = 0;
    await new Promise((resolve) => {
      cards.forEach((c, i) => {
        c.onclick = async () => {
          if (c.disabled) return;
          if (i === answer || answer == null) {
            cards.forEach((x) => (x.disabled = true));
            c.classList.add('picked'); audio.sfx('correct');
            this.fx('sparkle', { x: 600, y: 420 });
            this.observe(o.skill, misses === 0 ? 'independent' : misses === 1 ? 'retry' : 'guided', { detail: o.prompt });
            resolve();
          } else {
            misses++; c.classList.add('nope'); audio.sfx('gentle');
            setTimeout(() => c.classList.remove('nope'), 600);
            if (o.options[i].label && o.sayWrong !== false) { /* name what they chose gently */ }
            if (misses === 1) await this.say(who, o.hint || pick(RETRY), 'thinking');
            else { cards[answer].classList.add('glow'); await this.say(who, o.guide || 'This one! Let us tap it together.', 'happy'); }
          }
        };
      });
    });
    this.done(); this.wrap.classList.remove('cards-up');
    await this.wait(0.2);
    const praise = o.praise || pick(PRAISE);
    const actor = who && this.actors.get(who);
    if (actor) this.setPose(who, 'cheer');
    await this.say(who, misses ? (o.praiseRetry || 'Yes! You found it!') : praise, 'excited');
    if (actor) this.setPose(who, 'idle');
    if (o.reveal) await this.say(who, o.reveal);
  }

  // Tap the right object in the scene.
  async findMoment(o) {
    const who = o.who || null;
    await this.prompt(who, o.prompt);
    const ids = o.ids, answer = o.answer;
    if (!this.interactive) {
      await this.wait(1);
      const p = this.props.get(answer); if (p) { p.g.classList.add('glow'); this.fx('sparkle', { x: p.x, y: p.y }); audio.sfx('correct'); }
      await this.wait(0.8); if (p) p.g.classList.remove('glow');
      this.done();
      if (o.reveal) await this.say(who, o.reveal, 'excited');
      return;
    }
    this.wrap.classList.add('asking');
    let misses = 0;
    await new Promise((resolve) => {
      ids.forEach((id) => {
        const p = this.props.get(id) || null; const ac = !p && this.actors.get(id);
        const node = p ? p.g : ac ? ac.g : null; if (!node) return;
        node.classList.add('tappable');
        node.onpointerdown = async (e) => {
          e.preventDefault();
          if (this._found) return;
          const ok = Array.isArray(answer) ? answer.includes(id) : id === answer;
          if (ok) {
            this._found = true;
            ids.forEach((j) => { const q = this.props.get(j) || this.actors.get(j); if (q) { q.g.classList.remove('tappable'); q.g.onpointerdown = null; } });
            audio.sfx('correct'); this.fx('sparkle', { x: p ? p.x : ac.x, y: p ? p.y : ac.y - 150 });
            this.observe(o.skill, misses === 0 ? 'independent' : misses === 1 ? 'retry' : 'guided', { detail: o.prompt });
            resolve();
          } else {
            misses++; audio.sfx('gentle'); node.classList.add('nope'); setTimeout(() => node.classList.remove('nope'), 600);
            if (misses === 1) await this.say(who, o.hint || pick(RETRY), 'thinking');
            else { const q = this.props.get(Array.isArray(answer) ? answer[0] : answer); if (q) q.g.classList.add('glow'); await this.say(who, o.guide || 'Look! The glowing one!'); }
          }
        };
      });
    });
    this._found = false;
    ids.forEach((j) => { const q = this.props.get(j); if (q) q.g.classList.remove('glow'); });
    this.done();
    await this.say(who, misses ? 'Yes! You found it!' : (o.praise || pick(PRAISE)), 'excited');
    if (o.reveal) await this.say(who, o.reveal);
  }

  // Story choice (no wrong answer).
  async branchMoment(o) {
    const who = o.who || null;
    const cards = o.options.map((opt, i) => {
      const b = el('button', { class: 'card-opt', 'aria-label': opt.label || `choice ${i + 1}` });
      b.innerHTML = `<svg viewBox="-80 -80 160 160">${drawProp(opt.kind, opt.opts || {})}</svg>`;
      return b;
    });
    const row = el('div', { class: 'cards n' + cards.length }); cards.forEach((c) => row.append(c));
    const ear = el('button', { class: 'ear', 'aria-label': 'Hear the question again' }, icon('ear'));
    this.interact.innerHTML = ''; this.interact.append(ear, row);
    ear.onclick = () => this.pendingPrompt && this.pendingPrompt();
    this.wrap.classList.add('asking', 'cards-up');
    await this.prompt(who, o.prompt);
    let pickIdx;
    if (!this.interactive) { await this.wait(1.2); pickIdx = Math.floor(Math.random() * cards.length); cards[pickIdx].classList.add('picked'); await this.wait(0.6); }
    else pickIdx = await new Promise((resolve) => cards.forEach((c, i) => (c.onclick = () => { c.classList.add('picked'); audio.sfx('magic'); resolve(i); })));
    this.done(); this.wrap.classList.remove('cards-up');
    const opt = o.options[pickIdx];
    this.ctx.onChoice && this.ctx.onChoice({ episode: this.ep.id, choice: opt.label });
    if (opt.say) await this.say(who, opt.say, 'excited');
    if (opt.goto != null) this.gotoTarget = opt.goto;
  }

  // ---------- songs ----------
  async performSong(id, opts) {
    const song = SONGS.find((s) => s.id === id); if (!song) return;
    const singers = opts.singers || song.singers || [...this.actors.keys()];
    const lead = singers[0];
    const g = audio.groove(song.groove);
    const calm = !!(song.calm || this.ctx.calm); // bedtime: gentle sway, no cheering or confetti
    const groovePose = calm ? 'idle' : 'dance';
    singers.forEach((s) => this.setPose(s, groovePose));
    await sleep(g.barSec * 1000);
    let li = 0;
    for (const raw of song.lines) {
      await this.waitUnpaused(); if (this.clock.cancelled) { g.stop(); throw 'cancel'; }
      const line = typeof raw === 'string' ? { t: raw } : raw;
      const who = line.who || singers[li % singers.length] || lead;
      if (line.prop) { const pid = 'song' + li; this.addProp(pid, line.prop.kind, { x: line.prop.x ?? rand(250, 950), y: line.prop.y ?? rand(220, 420), s: line.prop.s || 0.8, opts: line.prop.opts || {}, anim: 'bob', enter: 'pop' }); }
      if (line.sfx) audio.sfx(line.sfx);
      if (line.fx) this.fx(line.fx, { x: rand(300, 900), y: rand(250, 450) });
      if (line.pose && !calm) singers.forEach((s) => this.setPose(s, line.pose));
      const t0 = performance.now();
      const ac = this.actors.get(who);
      this.subs.classList.add('karaoke');
      await this.say(who in CHARACTERS ? who : null, line.t, calm ? 'happy' : 'excited');
      const elapsed = (performance.now() - t0) / 1000;
      const bars = Math.max(1, Math.ceil(elapsed / g.barSec));
      const rest = bars * g.barSec - elapsed;
      if (rest > 0.05) await this.wait(Math.min(rest, g.barSec));
      if (line.pose && !calm) singers.forEach((s) => this.setPose(s, groovePose));
      li++;
    }
    this.subs.classList.remove('karaoke');
    if (calm) { audio.sfx('chime'); this.fx('sparkle', { x: 600, y: 300 }); await this.wait(2.2); }
    else { audio.sfx('tada'); this.fx('confetti', { x: 600, y: 300 }); singers.forEach((s) => this.setPose(s, 'cheer')); await this.wait(1.6); }
    g.stop();
    singers.forEach((s) => this.setPose(s, 'idle'));
    for (let i = 0; i < li; i++) this.removeProp('song' + i, 'none');
    this.ctx.onSong && this.ctx.onSong(id);
  }
}

function spread(n, area = [250, 230, 950, 520]) {
  const [x0, y0, x1, y1] = area, out = [];
  const cols = Math.ceil(Math.sqrt(n * 2)), rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    out.push([x0 + ((c + 0.5) / cols) * (x1 - x0) + rand(-25, 25), y0 + ((r + 0.5) / rows) * (y1 - y0) + rand(-20, 20)]);
  }
  return out;
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

export function icon(name) {
  const p = {
    home: '<path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4Z"/>',
    play: '<path d="M8 5 L19 12 L8 19Z"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/>',
    replay: '<path d="M12 5 A7 7 0 1 1 5 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M12 1 L12 9 L7 5Z"/>',
    turtle: '<ellipse cx="11" cy="13" rx="7" ry="5"/><circle cx="19.5" cy="12" r="2.6"/><rect x="5" y="16" width="3" height="4" rx="1"/><rect x="13" y="16" width="3" height="4" rx="1"/>',
    ear: '<path d="M14 3 C8 3 6 7 6 10 C6 13 9 14 9 17 C9 20 12 21 14 19 M10 10 C10 7 15 6 15 10 C15 12 12 12 12 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    back: '<path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M12 20 C2 13 4 5 9 5 C11 5 12 7 12 7 C12 7 13 5 15 5 C20 5 22 13 12 20Z"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10 V7 A4 4 0 0 1 16 7 V10" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    speaker: '<path d="M4 9 H8 L13 5 V19 L8 15 H4Z"/><path d="M16 8 Q19 12 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    moon: '<path d="M15 3 A9 9 0 1 0 21 15 A7 7 0 1 1 15 3Z"/>',
    star: '<path d="M12 2 L15 9 L22 9.5 L16.5 14 L18.5 21 L12 17 L5.5 21 L7.5 14 L2 9.5 L9 9Z"/>',
    game: '<path d="M7 7 H17 A5 5 0 0 1 22 12 V14 A4 4 0 0 1 15 16.5 L14 15 H10 L9 16.5 A4 4 0 0 1 2 14 V12 A5 5 0 0 1 7 7Z"/><path d="M6 10 V14 M4 12 H8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="11" r="1.4" fill="#fff"/><circle cx="18.5" cy="13.5" r="1.4" fill="#fff"/>',
  }[name] || '';
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${p}</svg>`;
}
