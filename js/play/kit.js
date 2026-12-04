// Magical Playground game kit.
// Every playground game and place runs inside one full-screen animated stage built here.
//
// STAGE: SVG in the same 1200x900 coordinate system as the story player. The visible
// window adapts to the screen, but the SAFE area x 260–940, y 40–880 is ALWAYS visible
// (portrait phones show extra sky/floor above and below; landscape shows extra sides).
// Lay out everything a child must see or tap inside SAFE: the WHOLE object, not just its centre
// (a 160-wide basket needs its centre between x 340 and 860). On a portrait phone the visible
// width is exactly SAFE (700 units), so ~4 big targets fit per row. Characters ~0.5 scale.
//
// A game module (js/play/games/<id>.js or js/play/places/<id>.js) default-exports:
//   {
//     levels: [{ name, ...data }],         // ≥3 meaningful levels for guided games (places may use 1)
//     levelArt(level, i) -> svg markup      // optional: small picture for the level picker card (viewBox -80 -80 160 160)
//     async play(g, level, index)           // runs ONE level; resolve to finish (kit then shows the
//                                           // celebration + "play again / next / back" card).
//                                           // Free-play places may loop until the child exits; call
//                                           // g.offerBreak() at natural stopping points.
//   }
// Everything awaited on `g` throws 'exit' when the child leaves, so plain async code is safe.
//
// Main API (g = Game):
//   g.setEnv(name, opts) | g.setBg(svgMarkup)          background (story worlds from art/backgrounds.js)
//   g.addActor(charId, {x,y,s,pose,dir,expr}) -> Actor  story characters (lulu, bella, rainbow, twinkle, bunny, ollie, mimi, puffy, sparky, avatar)
//       actor.pose('dance'|'cheer'|'wave'|'jump'|'clap'|'think'|'walk'|'idle'|'sleep'|'spin'|'point'|'nod'...), actor.expr('excited'|'thinking'|'sad'|'surprised'|'happy')
//       await actor.to(x, y, sec)   walks/flies there
//   g.sprite(markup, {x,y,s,rot,layer:'back'|'mid'|'front'|'ui', cls, r}) -> Sprite   any SVG drawn around (0,0)
//   g.prop(kind, opts, {x,y,s,...}) -> Sprite          shortcut for drawProp(kind, opts) (art/props.js + art/extra.js)
//       sprite.set({x,y,s,rot}), await sprite.to({x,y,s,rot}, sec, easing), sprite.anim('bob'|'float'|'spin'|'pulse'|'wiggle'|'sway'|'fly'|''),
//       sprite.glow(on), sprite.remove('pop'|'none'), sprite.art.innerHTML = newMarkup, sprite.r = hit radius
//   await g.say(who|null, text, {expr, pose, ar})      speak with lip sync + caption (who null = narrator)
//   await g.instruct(who, text, {ar})                  the CURRENT instruction: the ear button replays it, ع speaks Arabic
//   await g.word(text)                                 narrator says one word slowly (letters, numbers, names)
//   await g.wait(sec)
//   await g.tap(sprites) -> sprite                     waits for one tap (shows a gentle glow hint)
//   await g.pick(sprites, isRight,  (alias g.ask; g.pick(array) alone is a random choice) {skill, who, hint, guide, hintAr}) -> sprite   tap-to-answer with retry/hint/guided glow + observation
//   await g.dragTo(items, targets, {who}) -> {item, target}   drag OR tap-item-then-tap-target; drops elsewhere fly home
//   g.draggable(sprite, {onMove, onDrop, onTap, bounds})      free dragging (dollhouse, dress-up); returns detach()
//   g.attempt(skill) -> tracker; tracker.miss(); tracker.assist(); tracker.done(detail) -> 'independent'|'retry'|'guided'
//   g.nope(sprite) | g.yes(sprite) | g.fx('sparkle'|'hearts'|'confetti'|'stars', x, y, n) | g.sfx(name) | g.music(theme)
//   g.loop((dt, t) => {...}) -> stop()                 animation loop (pauses when hidden, slower in calm mode)
//   g.rounds(n) then g.roundDone()                     star dots in the top bar (no scores)
//   g.tray(html, onClick(button)) | g.clearTray()      HTML tool tray under the stage (palettes, menus)
//   await g.menu([{id, label, art}], prompt, who) -> id     big picture menu (places use it for activities)
//   await g.celebrate(who, text)                        cheer + confetti (kit also does this at the end)
//   await g.offerBreak(who, text) -> 'more' | throws 'exit'  natural stopping point inside free play
//   g.log(kind, secondsOverride?)                       (kit logs automatically on exit)
//   g.name, g.calm, g.level, g.index, g.def, g.SAFE, g.view {x0,y0,x1,y1}, g.rand/g.pick/g.shuffle
//   css(id, cssText)  (exported) inject module-specific styles once (do not edit css/app.css from a module)
// Dev: on localhost the running game is window.__g; /dev/play.html?g=<id>&l=<n>&mute=1&auto=1&speed=8
import { audio } from '../audio.js';
import { CHARACTERS, NARRATOR, drawCharacter } from '../art/characters.js';
import { drawProp } from '../art/props.js';
import { drawEnvironment } from '../art/backgrounds.js';
import { el, svgNS, tween, ease, fill, rand, pick, clamp, SPEED, store } from '../util.js';
import { icon } from '../engine/player.js';
import { progress } from '../progress.js';
import { app, limitReached, restScreenFor } from '../app.js';
import { extraProp } from './art/extra.js';

export const SAFE = { x0: 260, x1: 940, y0: 40, y1: 880 };
export const PRAISE = ['Yes! Wonderful, {name}!', 'You did it!', 'Hooray!', 'Great listening, {name}!', 'Super job!', 'That is it! Well done!', 'Yay! You are so clever!'];
export const RETRY = ['Hmm, not that one. Let us try again!', 'Good try! Listen again.', 'Almost! Try another one.'];
export const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
// Letter sounds written so device voices say the SOUND, not the letter name.
export const PHONICS = { a: 'ah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fff', g: 'guh', h: 'hhh', i: 'ih', j: 'juh', k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', o: 'aw', p: 'puh', q: 'kwuh', r: 'rrr', s: 'sss', t: 'tuh', u: 'uh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz' };
export const AR_PRAISE = 'أحسنتِ!';

export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const art = (kind, opts = {}) => extraProp(kind, opts) ?? drawProp(kind, opts);
export function css(id, text) { if (document.getElementById('css-' + id)) return; const st = document.createElement('style'); st.id = 'css-' + id; st.textContent = text; document.head.append(st); }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Sprite ----------
export class Sprite {
  constructor(game, markup, o = {}) {
    this.game = game;
    this.g = document.createElementNS(svgNS, 'g'); this.g.setAttribute('class', 'sp ' + (o.cls || ''));
    this.inner = document.createElementNS(svgNS, 'g'); this.inner.setAttribute('class', 'pinner ' + (o.anim || ''));
    this.art = document.createElementNS(svgNS, 'g'); this.art.innerHTML = markup;
    this.enter = document.createElementNS(svgNS, 'g'); this.enter.setAttribute('class', 'pin-enter');
    this.inner.append(this.art); this.enter.append(this.inner); this.g.append(this.enter);
    const { anim, cls, layer, pop, ...rest } = o; // options that are not plain fields (anim/front/etc. are methods)
    Object.assign(this, { x: 600, y: 450, s: 1, rot: 0, flip: 1, r: 90 }, rest);
    for (const k of Object.keys(rest)) if (typeof Sprite.prototype[k] === 'function') delete this[k];
    (game.layers[o.layer || 'mid'] || game.layers.mid).append(this.g);
    this.place();
    if (o.pop) { this.g.classList.add('pop-in'); }
  }
  place() { this.g.setAttribute('transform', `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)})${this.rot ? ` rotate(${this.rot.toFixed(1)})` : ''} scale(${(this.s * this.flip).toFixed(3)} ${this.s.toFixed(3)})`); }
  set(o) { Object.assign(this, o); this.place(); return this; }
  to(o, dur = 0.6, e = ease.inOut) {
    const a = { x: this.x, y: this.y, s: this.s, rot: this.rot }, b = { ...a, ...o };
    return this.game.tween(dur, (t) => { this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.s = a.s + (b.s - a.s) * t; this.rot = a.rot + (b.rot - a.rot) * t; this.place(); }, e);
  }
  anim(cls = '') { this.inner.setAttribute('class', 'pinner ' + cls); return this; }
  glow(on = true) { this.g.classList.toggle('glow', on); return this; }
  front(layer = 'front') { this.game.layers[layer].append(this.g); return this; }
  async remove(how = 'pop') { if (how !== 'none') { this.g.classList.add('pop-out'); await new Promise((r) => setTimeout(r, 330)); } this.g.remove(); this.dead = true; }
  draw(markup) { this.art.innerHTML = markup; return this; }
}

// ---------- Actor (story character rig) ----------
class Actor {
  constructor(game, id, p = {}) {
    const c = CHARACTERS[id];
    this.game = game; this.id = id; this.c = c;
    this.g = document.createElementNS(svgNS, 'g'); this.g.setAttribute('class', 'actor actor-' + id);
    this.rig = document.createElementNS(svgNS, 'g');
    this.rig.setAttribute('class', 'rig pose-' + (p.pose || (c.float ? 'float' : 'idle')));
    this.rig.style.setProperty('--bd', (Math.random() * 3).toFixed(2) + 's');
    const bob = document.createElementNS(svgNS, 'g'); bob.setAttribute('class', 'bob');
    bob.innerHTML = drawCharacter(id, { avatar: app.avatar });
    this.rig.append(bob); this.g.append(this.rig);
    game.layers.actors.append(this.g);
    Object.assign(this, { x: p.x ?? 600, y: p.y ?? 820, s: (p.s ?? 0.8) * (c.scale || 0.8) / 0.8, dir: p.dir === 'left' || p.dir === -1 ? -1 : 1, poseName: p.pose || 'idle' });
    if (p.expr) this.expr(p.expr);
    this.place();
  }
  place() { this.g.setAttribute('transform', `translate(${this.x.toFixed(1)} ${this.y.toFixed(1)}) scale(${(this.s * this.dir).toFixed(3)} ${this.s.toFixed(3)})`); }
  pose(p = 'idle') { if (p === 'idle' && this.c.float) p = 'float'; this.poseName = p; this.rig.setAttribute('class', this.rig.getAttribute('class').replace(/pose-\S+/, 'pose-' + p)); return this; }
  expr(e) { if (e && e !== 'happy') this.rig.dataset.expr = e; else delete this.rig.dataset.expr; return this; }
  face(d) { this.dir = d === 'left' ? -1 : 1; this.place(); }
  async to(x, y = this.y, dur = 1.2, pose) {
    const x0 = this.x, y0 = this.y; if (Math.abs(x - x0) > 4) this.dir = x > x0 ? 1 : -1;
    const prev = this.poseName; this.pose(pose || (this.c.float ? 'fly' : 'walk'));
    await this.game.tween(dur, (t) => { this.x = x0 + (x - x0) * t; this.y = y0 + (y - y0) * t; this.place(); });
    this.pose(prev === 'walk' || prev === 'fly' ? 'idle' : prev);
  }
  async act(pose, sec = 1.4) { const prev = this.poseName; this.pose(pose); await this.game.wait(sec); this.pose(prev === pose ? 'idle' : prev); }
  remove() { this.g.remove(); this.game.actors.delete(this.id); }
}

// ---------- Game ----------
export class Game {
  constructor(def, meta, level, index, opts = {}) {
    this.def = def; this.meta = meta; this.level = level; this.index = index; this.opts = opts;
    this.clock = { paused: false, cancelled: false };
    this.pending = new Set(); this.loops = new Set(); this.actors = new Map(); this.cleanups = [];
    this.stats = { rounds: 0, independent: 0, retry: 0, guided: 0 };
    this.name = app.name; this.SAFE = SAFE; this.rand = rand; this.shuffle = shuffle; this.art = art;
    const s = app.settings;
    this.calm = s.motion === 'gentle' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.arabic = !!s.arabic;
    this.started = Date.now();
    this.build();
    if (location.hostname === 'localhost') window.__g = this;
  }

  // ----- DOM -----
  build() {
    const root = document.getElementById('app'); root.innerHTML = '';
    this.wrap = el('div', { class: 'game' + (this.calm ? ' calm' : ''), 'data-game': this.meta.id });
    const vol = audio.settings.master ?? 1;
    this.top = el('div', { class: 'g-top' }, `
      <button class="gb g-home" aria-label="Leave the game">${icon('home')}</button>
      <div class="g-dots" aria-hidden="true"></div>
      <button class="gb g-ear" aria-label="Hear it again">${icon('ear')}</button>
      <button class="gb g-slow ${audio.settings.rate < 1 ? 'on' : ''}" aria-label="Slower voices">${icon('turtle')}</button>
      ${this.arabic ? '<button class="gb g-ar" aria-label="Arabic help"><span lang="ar">ع</span></button>' : ''}
      <button class="gb g-vol" aria-label="Volume" data-v="${vol}">${volIcon(vol)}</button>`);
    this.stageBox = el('div', { class: 'g-stage' });
    this.svg = document.createElementNS(svgNS, 'svg'); this.svg.setAttribute('class', 'g-svg'); this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    this.layers = {};
    for (const n of ['bg', 'back', 'mid', 'actors', 'front', 'ui', 'fx']) { const l = document.createElementNS(svgNS, 'g'); l.setAttribute('class', 'l-' + n); this.layers[n] = l; this.svg.append(l); }
    this.stageBox.append(this.svg);
    this.cap = el('div', { class: 'g-cap', 'aria-live': 'polite' });
    this.trayEl = el('div', { class: 'g-tray' });
    this.wrap.append(this.top, this.stageBox, this.cap, this.trayEl);
    root.append(this.wrap);
    this.top.querySelector('.g-home').onclick = () => this.exit();
    this.top.querySelector('.g-ear').onclick = () => this.replay();
    const slow = this.top.querySelector('.g-slow');
    slow.onclick = () => { const r = audio.settings.rate < 1 ? 1 : 0.8; audio.settings.rate = r; app.saveSettings({ rate: r }); slow.classList.toggle('on', r < 1); audio.sfx('tap'); this.replay(); };
    this.top.querySelector('.g-ar')?.addEventListener('click', () => this.arabicHelp());
    const vb = this.top.querySelector('.g-vol');
    vb.onclick = () => { const steps = [1, 0.6, 0.3]; const v = steps[(steps.indexOf(+vb.dataset.v) + 1) % steps.length] ?? 1; vb.dataset.v = v; vb.innerHTML = volIcon(v); audio.setMaster(v); app.saveSettings({ master: v }); audio.sfx('pop'); };
    this.onResize = () => this.fit(); window.addEventListener('resize', this.onResize);
    this.onVis = () => { this.clock.paused = document.hidden; };
    document.addEventListener('visibilitychange', this.onVis);
    this.svg.addEventListener('contextmenu', (e) => e.preventDefault());
    this.fit();
  }
  fit() {
    const b = this.stageBox.getBoundingClientRect();
    const a = Math.max(0.3, b.width / Math.max(1, b.height));
    let vw, vh;
    if (a >= 1200 / 900) { vh = 900; vw = Math.min(2200, 900 * a); } else { vw = clamp(900 * a, 700, 1200); vh = Math.min(1300, vw / a); }
    this.view = { x0: 600 - vw / 2, x1: 600 + vw / 2, y0: 450 - vh / 2, y1: 450 + vh / 2 };
    this.svg.setAttribute('viewBox', `${(600 - vw / 2).toFixed(0)} ${(450 - vh / 2).toFixed(0)} ${vw.toFixed(0)} ${vh.toFixed(0)}`);
  }

  // ----- lifecycle -----
  check() { if (this.clock.cancelled) throw 'exit'; }
  exit() {
    if (this.clock.cancelled) return;
    this.clock.cancelled = true;
    audio.stopSpeech();
    this.teardown();
    this.logPlay(false);
    (this.opts.onExit || (() => {}))();
  }
  teardown() {
    this.loops.forEach((l) => (l.stop = true)); this.loops.clear();
    this.pending.forEach((rej) => rej('exit')); this.pending.clear();
    this.cleanups.forEach((f) => { try { f(); } catch {} }); this.cleanups = [];
    window.removeEventListener('resize', this.onResize); document.removeEventListener('visibilitychange', this.onVis);
  }
  logPlay(completed) {
    if (this._logged) return; this._logged = true;
    const seconds = Math.round((Date.now() - this.started) / 1000);
    if (seconds < 3 && !completed) return;
    progress.logPlay({ game: this.meta.id, kind: this.meta.kind, level: this.index, seconds, completed, ...this.stats, story: this.opts.fromStory || null });
  }
  // a promise that rejects with 'exit' when the child leaves
  hold(executor) {
    return new Promise((resolve, reject) => {
      if (this.clock.cancelled) return reject('exit');
      const rej = (e) => reject(e);
      this.pending.add(rej);
      executor((v) => { this.pending.delete(rej); resolve(v); }, (e) => { this.pending.delete(rej); reject(e); });
    });
  }
  async tween(dur, fn, e = ease.inOut) { this.check(); await tween(this.clock, this.calm ? dur * 1.25 : dur, fn, e); this.check(); }
  async wait(sec) { return this.tween(sec, () => {}); }

  // ----- scene -----
  setEnv(name, opts = {}) { this.layers.bg.innerHTML = drawEnvironment(name, opts); this.wrap.dataset.env = name; }
  setBg(markup) { this.layers.bg.innerHTML = markup; }
  addActor(id, p = {}) { if (!CHARACTERS[id]) return null; this.actors.get(id)?.remove(); const a = new Actor(this, id, p); this.actors.set(id, a); return a; }
  actor(id) { return this.actors.get(id); }
  sprite(markup, o = {}) { return new Sprite(this, markup, o); }
  prop(kind, opts = {}, o = {}) { return new Sprite(this, art(kind, opts), { kind, ...o }); }
  clearLayer(...names) { names.forEach((n) => (this.layers[n].innerHTML = '')); }

  // ----- voice & captions -----
  caption(who, text, ar) {
    const c = who ? CHARACTERS[who] : null;
    const words = text.split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
    this.cap.innerHTML = `${c ? `<span class="who" style="--c:${c.color}">${c.name}</span>` : '<span class="who narr">✦</span>'}<span class="line">${words}</span>${this.arabic && ar ? `<div class="ar" dir="rtl" lang="ar">${esc(ar)}</div>` : ''}`;
    return this.cap.querySelectorAll('.w');
  }
  async say(who, text, o = {}) {
    this.check();
    const line = fill(text, { name: this.name });
    const c = who ? CHARACTERS[who] : null;
    const ac = who && this.actors.get(who);
    if (ac && o.expr) ac.expr(o.expr);
    const prev = ac && ac.poseName; if (ac && o.pose) ac.pose(o.pose);
    const words = this.caption(who, line, o.ar);
    await new Promise((resolve) => {
      const rej = () => resolve(); this.pending.add(rej);
      audio.speak(line, c ? c.voice : NARRATOR.voice, {
        onStart: () => ac && ac.rig.classList.add('talking'),
        onWord: (i) => words.forEach((w, k) => w.classList.toggle('on', k === i)),
        onEnd: () => ac && ac.rig.classList.remove('talking'),
      }).then(() => { this.pending.delete(rej); resolve(); });
    });
    if (ac) { ac.rig.classList.remove('talking'); if (o.pose) ac.pose(prev === 'walk' ? 'idle' : prev); }
    this.check();
  }
  async instruct(who, text, o = {}) { this.current = { who, text, ar: o.ar }; return this.say(who, text, o); }
  replay() { if (!this.current || this.clock.cancelled) return; audio.stopSpeech(); setTimeout(() => this.say(this.current.who, this.current.text, { ar: this.current.ar }).catch(() => {}), 60); }
  async arabicHelp() {
    const ar = this.current?.ar || this.meta.ar;
    if (!ar) { audio.sfx('gentle'); return; }
    this.caption(this.current?.who, fill(this.current?.text || '', { name: this.name }), ar);
    const spoke = await audio.speakAr(ar);
    if (!spoke) { const a = this.cap.querySelector('.ar'); a?.classList.add('flash'); }
  }
  async word(text, who = null) {
    this.check();
    const c = who ? CHARACTERS[who] : null; const v = { ...(c ? c.voice : NARRATOR.voice) }; v.rate = (v.rate || 1) * 0.85;
    await new Promise((resolve) => { const rej = () => resolve(); this.pending.add(rej); audio.speak(String(text), v, {}).then(() => { this.pending.delete(rej); resolve(); }); });
    this.check();
  }
  sfx(n) { audio.sfx(n); }
  music(theme) { theme ? audio.playTheme(theme) : audio.stopMusic(); }

  // ----- input -----
  // while waiting for a pick or drop, characters that are not choices let taps pass through to the items beneath them
  picking(d) { this._pick = Math.max(0, (this._pick || 0) + d); this.svg.classList.toggle('picking', this._pick > 0); }
  toSvg(e) { const p = this.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const m = this.svg.getScreenCTM(); return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 }; }
  tap(items, { hint = true } = {}) {
    return this.hold((resolve) => {
      const offs = [];
      const finish = (it) => { offs.forEach((f) => f()); items.forEach((i) => i && i.g.classList.remove('tappable', 'pickable')); this.picking(-1); resolve(it); };
      this.picking(1);
      items.forEach((it) => {
        if (!it || it.dead) return;
        it.g.classList.add('pickable');
        if (hint) it.g.classList.add('tappable');
        const h = (e) => { e.preventDefault(); e.stopPropagation(); finish(it); };
        it.g.addEventListener('pointerdown', h); offs.push(() => it.g.removeEventListener('pointerdown', h));
      });
      this.cleanups.push(() => offs.forEach((f) => f()));
    });
  }
  attempt(skill) {
    const g = this; let misses = 0, assisted = false;
    return {
      get misses() { return misses; },
      miss() { misses++; }, assist() { assisted = true; },
      done(detail) {
        const result = misses === 0 && !assisted ? 'independent' : misses <= 1 && !assisted ? 'retry' : 'guided';
        g.observe(skill, result, detail); return result;
      },
    };
  }
  observe(skill, result, detail = '') {
    this.stats[result] = (this.stats[result] || 0) + 1;
    if (!skill || this.meta.kind !== 'guided' || this.opts.preview) return;
    progress.addObs({ skill, result, game: this.meta.id, detail: String(detail).slice(0, 80), level: this.meta.grade || 'K', source: 'game' });
  }
  // Tap-to-answer with gentle feedback. 1st miss: hint; 2nd miss: the right one glows (guided).
  // g.pick(array) -> random element;  g.pick(sprites, isRight, opts) -> waits for the child's tap (see header)
  pick(items, isRight, o = {}) { return typeof isRight === 'function' ? this.ask(items, isRight, o) : pick(items); }
  async ask(items, isRight, o = {}) {
    const tr = this.attempt(o.skill);
    for (;;) {
      const it = await this.tap(items);
      if (isRight(it)) { items.forEach((r) => r && !r.dead && r.glow(false)); this.yes(it); tr.done(o.detail || this.current?.text); return it; }
      tr.miss(); this.nope(it);
      if (tr.misses === 1) await this.say(o.who ?? this.current?.who ?? null, o.hint || pick(RETRY), { expr: 'thinking', ar: o.hintAr });
      else { tr.assist(); items.filter(isRight).forEach((r) => r.glow(true)); await this.say(o.who ?? this.current?.who ?? null, o.guide || 'Look! The glowing one!'); }
    }
  }
  // Drag (or tap item, then tap target). Resolves with the first drop onto any target.
  dragTo(items, targets, o = {}) {
    return this.hold((resolve) => {
      let selected = null; const offs = [];
      const on = (node, ev, fn, opt) => { node.addEventListener(ev, fn, opt); offs.push(() => node.removeEventListener(ev, fn, opt)); };
      const live = () => items.filter((i) => !i.dead && !i.locked);
      live().forEach((it) => { if (it.hx == null) { it.hx = it.x; it.hy = it.y; } it.g.classList.add('draggable'); });
      targets.forEach((t) => t.g && t.g.classList.add('droppable'));
      this.picking(1);
      const finish = (item, target) => {
        offs.forEach((f) => f()); items.forEach((i) => i.g.classList.remove('draggable', 'selected')); targets.forEach((t) => t.g && t.g.classList.remove('droppable', 'hover'));
        this.picking(-1); resolve({ item, target });
      };
      const hit = (x, y, skip) => { let best = null, bd = 1e9; for (const t of targets) { if (t === skip || t.dead) continue; const d = Math.hypot(t.x - x, t.y - y); if (d < (t.r ?? 110) && d < bd) { bd = d; best = t; } } return best; };
      const select = (it) => { if (selected) selected.g.classList.remove('selected'); selected = it; if (it) { it.g.classList.add('selected'); audio.sfx('pop'); } };
      live().forEach((it) => {
        on(it.g, 'pointerdown', (e) => {
          if (it.locked) return;
          e.preventDefault(); e.stopPropagation();
          const p0 = this.toSvg(e), ox = it.x - p0.x, oy = it.y - p0.y; let dragging = false;
          try { this.svg.setPointerCapture(e.pointerId); } catch {}
          const move = (ev) => {
            const p = this.toSvg(ev);
            if (!dragging && Math.hypot(p.x - p0.x, p.y - p0.y) > 14) { dragging = true; select(null); it.front('ui'); it.g.classList.add('lifted'); }
            if (dragging) { it.set({ x: p.x + ox, y: p.y + oy }); targets.forEach((t) => t.g && t.g.classList.toggle('hover', t === hit(it.x, it.y, it))); }
          };
          const up = () => {
            this.svg.removeEventListener('pointermove', move); this.svg.removeEventListener('pointerup', up); this.svg.removeEventListener('pointercancel', up);
            it.g.classList.remove('lifted');
            if (!dragging) { select(selected === it ? null : it); return; }
            const t = hit(it.x, it.y, it);
            if (t) { audio.sfx('tap'); finish(it, t); } else { audio.sfx('whoosh'); it.to({ x: it.hx, y: it.hy }, 0.35).catch(() => {}); }
          };
          this.svg.addEventListener('pointermove', move); this.svg.addEventListener('pointerup', up); this.svg.addEventListener('pointercancel', up);
          offs.push(() => { this.svg.removeEventListener('pointermove', move); this.svg.removeEventListener('pointerup', up); });
        });
      });
      targets.forEach((t) => {
        if (!t.g) return;
        on(t.g, 'pointerdown', async (e) => {
          if (!selected || items.includes(t)) return;
          e.preventDefault(); e.stopPropagation();
          const it = selected; select(null); it.front('ui');
          await it.to({ x: t.x + (t.dropDx || 0), y: t.y + (t.dropDy || 0) }, 0.45).catch(() => {});
          finish(it, t);
        });
      });
      this.cleanups.push(() => offs.forEach((f) => f()));
    });
  }
  // persistent free dragging; returns detach()
  draggable(sp, o = {}) {
    const down = (e) => {
      e.preventDefault(); e.stopPropagation();
      const p0 = this.toSvg(e), ox = sp.x - p0.x, oy = sp.y - p0.y; let dragging = false;
      try { this.svg.setPointerCapture(e.pointerId); } catch {}
      const move = (ev) => {
        const p = this.toSvg(ev);
        if (!dragging && Math.hypot(p.x - p0.x, p.y - p0.y) > 12) { dragging = true; sp.g.classList.add('lifted'); o.onStart && o.onStart(sp); }
        if (dragging) { let x = p.x + ox, y = p.y + oy; if (o.bounds) { x = clamp(x, o.bounds.x0, o.bounds.x1); y = clamp(y, o.bounds.y0, o.bounds.y1); } sp.set({ x, y }); o.onMove && o.onMove(sp); }
      };
      const up = () => { this.svg.removeEventListener('pointermove', move); this.svg.removeEventListener('pointerup', up); this.svg.removeEventListener('pointercancel', up); sp.g.classList.remove('lifted'); dragging ? o.onDrop && o.onDrop(sp) : o.onTap && o.onTap(sp); };
      this.svg.addEventListener('pointermove', move); this.svg.addEventListener('pointerup', up); this.svg.addEventListener('pointercancel', up);
    };
    sp.g.addEventListener('pointerdown', down); sp.g.classList.add('draggable');
    const off = () => sp.g.removeEventListener('pointerdown', down);
    this.cleanups.push(off); return off;
  }
  // background taps in SVG coordinates (art studio stamps, dollhouse rooms)
  onStageTap(fn) { const h = (e) => { if (e.target.closest('.sp.draggable,.sp.tappable')) return; fn(this.toSvg(e), e); }; this.svg.addEventListener('pointerdown', h); const off = () => this.svg.removeEventListener('pointerdown', h); this.cleanups.push(off); return off; }

  // ----- feedback -----
  nope(it) { audio.sfx('gentle'); if (!it) return; it.g.classList.remove('nope'); void it.g.getBBox; it.g.classList.add('nope'); setTimeout(() => it.g.classList.remove('nope'), 600); }
  yes(it) { audio.sfx('correct'); if (it) { this.fx('sparkle', it.x, it.y); it.glow(false); } }
  fx(kind, x = 600, y = 400, n) {
    const g = document.createElementNS(svgNS, 'g'); g.setAttribute('class', 'burst burst-' + kind);
    const count = Math.round((n || (kind === 'confetti' ? 40 : 14)) * (this.calm ? 0.5 : 1));
    let h = '';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand(-0.2, 0.2), d = rand(80, kind === 'confetti' ? 420 : 200);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d - (kind === 'confetti' ? 120 : 0);
      const col = pick(['#ff9fc4', '#ffd65a', '#c9a7f5', '#8cc8ff', '#8fe3b0', '#ffb27a']);
      const shape = kind === 'hearts' ? '<path d="M0 8 C-14 -2 -6 -12 0 -5 C6 -12 14 -2 0 8Z" fill="#ff6fa5"/>'
        : kind === 'confetti' ? `<rect x="-6" y="-3" width="12" height="7" fill="${col}"/>`
        : kind === 'stars' ? `<path d="M0 -12 L3.5 -4 L12 -3.5 L5.5 2 L7.5 10.5 L0 6 L-7.5 10.5 L-5.5 2 L-12 -3.5 L-3.5 -4Z" fill="${col}"/>`
        : `<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="${i % 2 ? '#fff6a8' : '#fff'}"/>`;
      h += `<g style="--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;animation-delay:${(i % 5) * 0.03}s" class="particle"><g transform="scale(${rand(0.8, 2).toFixed(2)})">${shape}</g></g>`;
    }
    g.innerHTML = h; g.setAttribute('transform', `translate(${x} ${y})`); this.layers.fx.append(g);
    setTimeout(() => g.remove(), 1900);
  }
  async celebrate(who, text) {
    audio.sfx('tada'); this.fx('confetti', 600, 300);
    const ac = who && this.actors.get(who); if (ac) ac.pose('cheer');
    await this.say(who, text || pick(PRAISE), { expr: 'excited' });
    if (ac) ac.pose('idle');
  }

  // ----- loop -----
  loop(fn) {
    const L = { stop: false }; this.loops.add(L);
    let last = performance.now(), t = 0;
    const step = (now) => {
      if (L.stop || this.clock.cancelled) return;
      const dt = Math.min(0.05, (now - last) / 1000) * SPEED * (this.calm ? 0.6 : 1); last = now;
      if (!this.clock.paused) { t += dt; fn(dt, t); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return () => { L.stop = true; this.loops.delete(L); };
  }

  // ----- chrome -----
  rounds(n) { this.nRounds = n; this.doneRounds = 0; this.top.querySelector('.g-dots').innerHTML = Array.from({ length: n }, () => `<i>${icon('star')}</i>`).join(''); }
  roundDone() { this.stats.rounds++; const d = this.top.querySelectorAll('.g-dots i')[this.doneRounds++]; if (d) d.classList.add('on'); }
  tray(html, onClick) {
    this.trayEl.innerHTML = html; this.wrap.classList.toggle('has-tray', !!html);
    if (onClick) this.trayEl.querySelectorAll('button').forEach((b) => (b.onclick = () => { if (!this.clock.cancelled) onClick(b); }));
    this.fit();
  }
  clearTray() { this.tray(''); }
  menu(items, prompt, who) {
    const box = el('div', { class: 'g-menu' });
    box.innerHTML = `<div class="g-menu-cards">${items.map((it) => `<button class="g-mcard" data-id="${it.id}" aria-label="${esc(it.label)}"><svg viewBox="-80 -80 160 160">${it.art || ''}</svg><span>${esc(it.label)}</span></button>`).join('')}</div>`;
    this.wrap.append(box);
    this.cleanups.push(() => box.remove());
    if (prompt) this.instruct(who ?? null, prompt).catch(() => {});
    return this.hold((resolve) => {
      box.querySelectorAll('.g-mcard').forEach((b) => (b.onclick = () => {
        audio.sfx('magic'); audio.stopSpeech();
        const it = items.find((x) => x.id === b.dataset.id); box.remove();
        if (it.label) this.word(it.label).catch(() => {});
        resolve(b.dataset.id);
      }));
    });
  }
  async offerBreak(who, text) {
    if (limitReached()) { await this.say(who, 'That was lovely play time. Time to rest now!'); this.exit(); throw 'exit'; }
    const choice = await this.menu([
      { id: 'more', label: 'Keep playing', art: `<g transform="scale(1.1)">${drawProp('star', {})}</g>` },
      { id: 'done', label: 'All done', art: `<g transform="translate(0 6) scale(1.2)">${drawProp('heart', { color: '#ff9fc4' })}</g>` },
    ], text || 'Do you want to keep playing, or are you all done?', who);
    if (choice === 'done') { await this.say(who, 'Thank you for playing with me, {name}! See you soon!').catch(() => {}); this.exit(); throw 'exit'; }
    return 'more';
  }
}

function volIcon(v) {
  const bars = v >= 1 ? 3 : v >= 0.6 ? 2 : 1;
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9 H7 L12 5 V19 L7 15 H3Z"/>${bars >= 1 ? '<path d="M15 9.5 Q16.6 12 15 14.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' : ''}${bars >= 2 ? '<path d="M17.5 7.5 Q20.5 12 17.5 16.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' : ''}${bars >= 3 ? '<path d="M20 5.5 Q24.5 12 20 18.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' : ''}</svg>`;
}

// Small scene snapshot (episode scene) as SVG markup, used by story-linked games.
export function sceneSnapshot(sc, avatarCfg) {
  const cast = Object.entries(sc.cast || {}).slice(0, 3);
  return `${drawEnvironment(sc.env, sc.envOpts || {})}${(sc.props || []).slice(0, 6).map((p) => `<g transform="translate(${p.x ?? 600} ${p.y ?? 450}) scale(${p.s ?? 1})">${drawProp(p.kind, p.opts || {})}</g>`).join('')}
    ${cast.map(([id, p]) => { const c = CHARACTERS[id]; if (!c) return ''; const s = (p.s ?? 1) * (c.scale || 0.8); return `<g transform="translate(${p.x ?? 600} ${p.y ?? 790}) scale(${p.dir === 'left' ? -s : s} ${s})"><g class="rig pose-${c.float ? 'float' : 'idle'}"><g class="bob">${drawCharacter(id, { avatar: avatarCfg })}</g></g></g>`; }).join('')}`;
}

// ---------- runner ----------
// runGame(meta, def, {level, index, onExit, fromStory, custom}) — shows intro, plays, then the end card.
export async function runGame(meta, def, opts = {}) {
  if (limitReached()) return restScreenFor(opts.onExit);
  const levels = opts.custom ? [opts.custom] : def.levels;
  let index = opts.index ?? 0;
  for (;;) {
    const level = levels[index];
    const g = new Game(def, meta, level, index, { ...opts, onExit: opts.onExit });
    try {
      if (meta.env) g.setEnv(meta.env, meta.envOpts || {});
      if (meta.music) g.music(meta.music);
      await def.play(g, level, index);
      g.logPlay(true);
      try { opts.onComplete && opts.onComplete(meta, index); } catch (e) { console.error(e); }
      const next = await endCard(g, meta, levels, index, opts);
      g.teardown();
      if (next === 'again') continue;
      if (next === 'next') { index++; continue; }
      if (next === 'story') return opts.onStory && opts.onStory();
      return opts.onExit && opts.onExit();
    } catch (e) {
      if (e !== 'exit') { console.error(e); g.teardown(); g.logPlay(false); return opts.onExit && opts.onExit(); }
      return; // exit already handled
    }
  }
}

const TV = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="5" width="18" height="13" rx="3"/><path d="M10 9 L15 11.5 L10 14Z" fill="#fff"/></svg>';
function endCard(g, meta, levels, index, opts) {
  const who = meta.host;
  const hasNext = index + 1 < levels.length && !opts.custom;
  const box = el('div', { class: 'g-end' });
  box.innerHTML = `<div class="g-end-card"><svg class="g-end-star" viewBox="-80 -80 160 160">${drawProp('star', {})}</svg>
    <h2>You did it!</h2>
    <div class="g-end-row">
      <button class="btn-round g-again" aria-label="Play again">${icon('replay')}</button>
      ${hasNext ? `<button class="btn-big g-next" aria-label="Next game">${icon('play')}</button>` : ''}
      ${opts.storyId ? `<button class="btn-round g-story" aria-label="Watch the story">${TV}</button>` : ''}
      <button class="btn-round g-back" aria-label="Back">${icon('home')}</button></div></div>`;
  g.wrap.append(box);
  audio.sfx('tada'); g.fx('confetti', 600, 300);
  const ac = who && g.actors.get(who); if (ac) ac.pose('cheer');
  const line = hasNext ? 'You did it, {name}! Play again, or try the next one?' : 'You did it, {name}! What a lovely game.';
  g.say(who && CHARACTERS[who] ? who : null, line).catch(() => {});
  return new Promise((resolve) => {
    const go = (v) => () => { audio.stopSpeech(); audio.sfx('tap'); resolve(v); };
    box.querySelector('.g-again').onclick = go('again');
    box.querySelector('.g-next')?.addEventListener('click', go('next'));
    box.querySelector('.g-story')?.addEventListener('click', go('story'));
    box.querySelector('.g-back').onclick = go('back');
  });
}
