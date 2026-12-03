// My Magical Castle: a calm, optional play space. No purchases, timers, decay or random rewards.
import { el, store, fill } from './util.js';
import { audio } from './audio.js';
import { drawCharacter, AVATAR_OPTIONS, DEFAULT_AVATAR, CHARACTERS, star, INK } from './art/characters.js';
import { drawProp } from './art/props.js';
import { icon } from './engine/player.js';
import { app, say, toast } from './app.js';

const WALLS = ['#ffd1e3', '#e7dcff', '#d1f5ee', '#fff1c2', '#d6ecff'];
const state = () => ({ wall: WALLS[0], souvenirs: [], plant: 0, ...store.get('castle', {}) });
const save = (s) => store.set('castle', s);

export function addSouvenir(ep) {
  const s = state();
  if (s.souvenirs.some((x) => x.ep === ep.id)) return false;
  s.souvenirs.push({ kind: ep.souvenir || 'star', ep: ep.id, title: ep.title, t: Date.now() });
  save(s); return true;
}

function roomSVG(s) {
  const shelfSlots = s.souvenirs.slice(-12);
  const drawings = store.get('drawings', []).slice(-2);
  const kitten = (x, y, sc, filter, cls) => `<g class="hot ${cls}" transform="translate(${x} ${y}) scale(${sc})" style="${filter ? 'filter:hue-rotate(' + filter + 'deg)' : ''}"><g class="rig pose-idle" style="--bd:${x % 3}s"><g class="bob">${drawCharacter('lulu')}</g></g></g>`;
  return `<svg class="room" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" aria-label="My magical castle room">
    <rect x="-400" y="-200" width="2000" height="1300" fill="${s.wall}"/>
    ${Array.from({ length: 20 }, (_, i) => star(-300 + i * 100, 60 + (i % 3) * 30, 9, '#fff', 'stroke="none" opacity=".6"')).join('')}
    <g transform="translate(600 240) scale(.8)"><path d="M-170 140 V-60 Q-170 -170 0 -170 Q170 -170 170 -60 V140Z" fill="#9fdcff" stroke="${INK}" stroke-width="8"/>
      <path d="M-120 140 L-120 40 L-70 0 L-20 40 L-20 140Z M20 140 L20 30 L80 -20 L140 30 L140 140Z" fill="#fff0f6" stroke="${INK}" stroke-width="5"/>
      <path d="M-170 -10 H170 M0 -170 V140" stroke="${INK}" stroke-width="8"/>
      <path d="M-200 -180 Q-190 0 -220 160 L-160 160 Q-140 0 -160 -180Z M200 -180 Q190 0 220 160 L160 160 Q140 0 160 -180Z" fill="#ff9fc4" stroke="${INK}" stroke-width="5"/></g>
    <g>${[0, 1].map((r) => `<rect x="${r ? 770 : 235}" y="190" width="195" height="18" rx="6" fill="#e3b072" stroke="${INK}" stroke-width="4"/><rect x="${r ? 770 : 235}" y="340" width="195" height="18" rx="6" fill="#e3b072" stroke="${INK}" stroke-width="4"/>`).join('')}
      ${shelfSlots.map((x, i) => { const side = i % 2, row = Math.floor(i / 2) % 2, col = Math.floor(i / 4); const sx = (side ? 805 : 270) + col * 62, sy = row ? 305 : 155;
        return `<g class="hot souv" data-i="${i}" transform="translate(${sx} ${sy}) scale(.42)">${drawProp(x.kind, {})}</g>`; }).join('')}</g>
    ${drawings.map((d, i) => `<g transform="translate(${i ? 880 : 320} 500) scale(.7)"><rect x="-90" y="-70" width="180" height="140" fill="#fff" stroke="#e3b072" stroke-width="12"/><image href="${d.src}" x="-80" y="-60" width="160" height="120" preserveAspectRatio="xMidYMid slice"/></g>`).join('')}
    <rect x="-400" y="660" width="2000" height="400" fill="#f3d9b5"/><ellipse cx="600" cy="800" rx="440" ry="80" fill="#ffc6dc" stroke="${INK}" stroke-width="5"/>
    <g class="hot plant" transform="translate(240 690) scale(1.1)">${drawProp('plant', { stage: s.plant, color: 'pink' })}</g>
    <g class="hot musicbox" transform="translate(960 730)"><rect x="-60" y="-50" width="120" height="70" rx="10" fill="#c9a7f5" stroke="${INK}" stroke-width="5"/><path d="M-60 -50 L-50 -90 L50 -90 L60 -50" fill="#e7dcff" stroke="${INK}" stroke-width="5"/>${star(0, -18, 16, '#ffd65a', `stroke="${INK}" stroke-width="3"`)}</g>
    <g class="hot me" transform="translate(600 800) scale(.85)"><g class="rig pose-idle"><g class="bob">${drawCharacter('avatar', { avatar: app.avatar })}</g></g></g>
    ${kitten(420, 840, 0.42, 0, 'kit1')}${kitten(800, 850, 0.38, 190, 'kit2')}
  </svg>`;
}

export function openCastle(back) {
  audio.playTheme('princess');
  const s = state();
  const scr = el('div', { class: 'castle-screen' });
  const render = () => {
    const st = state();
    scr.innerHTML = `<div class="castle-top"><button class="roundbtn back" aria-label="Back">${icon('back')}</button></div>${roomSVG(st)}
      <div class="castle-dock">
        <button class="dock-btn" data-a="paint" aria-label="Paint the walls"><svg viewBox="-60 -60 120 120"><circle r="44" fill="${st.wall}" stroke="${INK}" stroke-width="5"/>${star(0, 0, 22, '#fff')}</svg></button>
        <button class="dock-btn" data-a="dress" aria-label="Change my clothes"><svg viewBox="-150 -420 300 300">${drawCharacter('avatar', { avatar: app.avatar })}</svg></button>
        <button class="dock-btn" data-a="draw" aria-label="Draw a picture"><svg viewBox="-60 -60 120 120"><rect x="-40" y="-44" width="80" height="88" rx="8" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-24 20 Q0 -30 24 10" stroke="#ff6fa5" stroke-width="8" fill="none" stroke-linecap="round"/></svg></button>
        <button class="dock-btn" data-a="gallery" aria-label="My drawings"><svg viewBox="-60 -60 120 120"><rect x="-44" y="-36" width="88" height="72" rx="6" fill="#bfe6ff" stroke="#e3b072" stroke-width="8"/><path d="M-30 24 L-6 -6 L10 12 L22 0 L34 24Z" fill="#8ee6a8"/></svg></button>
      </div>`;
    wire();
  };
  const wire = () => {
    scr.querySelector('.back').onclick = () => { audio.stopSpeech(); back(); };
    const room = scr.querySelector('.room');
    scr.style.background = state().wall;
    const fit = () => { // narrow screens: show the whole decorated area (x 220-980) instead of cropping the shelves
      const b = room.getBoundingClientRect(); if (!b.width) return;
      const narrow = b.width / b.height < 1.05;
      room.setAttribute('viewBox', narrow ? '215 40 770 860' : '0 0 1200 900');
      room.setAttribute('preserveAspectRatio', narrow ? 'xMidYMax meet' : 'xMidYMid slice');
    };
    requestAnimationFrame(fit); window.onresize = fit;
    room.querySelectorAll('.kit1,.kit2').forEach((k) => (k.onclick = () => {
      const rig = k.querySelector('.rig'); rig.setAttribute('class', 'rig pose-jump'); audio.sfx('meow');
      burstHearts(room, k); setTimeout(() => rig.setAttribute('class', 'rig pose-idle'), 1300);
    }));
    room.querySelector('.plant').onclick = () => {
      const st = state();
      if (st.plant < 3) { st.plant++; save(st); audio.sfx('grow'); say(st.plant === 3 ? 'Your flower bloomed! It is so pretty!' : 'Splash! Your plant is growing!'); render(); }
      else { audio.sfx('sparkle'); say('Your flower is happy and beautiful!'); }
    };
    room.querySelector('.musicbox').onclick = () => {
      const me = room.querySelector('.me .rig');
      if (audio.current === 'bedtime') { audio.playTheme('princess'); me.setAttribute('class', 'rig pose-idle'); }
      else { audio.playTheme('bedtime'); me.setAttribute('class', 'rig pose-dance'); audio.sfx('sparkle'); }
    };
    room.querySelector('.me').onclick = () => { const r = room.querySelector('.me .rig'); r.setAttribute('class', 'rig pose-wave'); say('That is you, {name}! Hello!'); setTimeout(() => r.setAttribute('class', 'rig pose-idle'), 2000); };
    room.querySelectorAll('.souv').forEach((g) => (g.onclick = () => { const x = state().souvenirs.slice(-12)[+g.dataset.i]; audio.sfx('chime'); if (x) say('You got this from ' + x.title + '!'); }));
    scr.querySelectorAll('.dock-btn').forEach((b) => (b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'paint') { const st = state(); st.wall = WALLS[(WALLS.indexOf(st.wall) + 1) % WALLS.length]; save(st); audio.sfx('magic'); render(); }
      if (a === 'dress') openAvatarMaker(() => { scr.remove(); openCastle(back); });
      if (a === 'draw') openDrawpad(render);
      if (a === 'gallery') openGallery();
    }));
  };
  document.getElementById('app').innerHTML = ''; document.getElementById('app').append(scr);
  render();
  say('Welcome to your magical castle, {name}!', 'bella');
}

function burstHearts(svg, g) {
  const b = g.getBBox ? g.getBBox() : null;
  const ns = 'http://www.w3.org/2000/svg';
  const m = g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
  const x = +m[1], y = +m[2] - 100;
  const h = document.createElementNS(ns, 'g'); h.setAttribute('transform', `translate(${x} ${y})`);
  h.innerHTML = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<g class="particle" style="--dx:${Math.cos(a) * 120}px;--dy:${Math.sin(a) * 120 - 60}px"><path d="M0 12 C-20 -2 -8 -18 0 -7 C8 -18 20 -2 0 12Z" fill="#ff6fa5"/></g>`; }).join('');
  svg.append(h); setTimeout(() => h.remove(), 1500);
}

// ---------- drawing ----------
function openDrawpad(onSave) {
  const COLS = ['#5a3a5c', '#ff5a6e', '#ffa94d', '#ffd65a', '#6fd38a', '#5ab0ff', '#b58cf0', '#ff9fc4'];
  let color = COLS[1], size = 14, drawing = false, last = null, dirty = false;
  const d = el('div', { class: 'drawpad' });
  d.innerHTML = `<canvas aria-label="Drawing paper"></canvas><div class="tools">
    <button class="roundbtn x" aria-label="Close">${icon('back')}</button>
    <div class="swatches">${COLS.map((c, i) => `<button class="sw ${i === 1 ? 'on' : ''}" style="background:${c}" data-c="${c}" aria-label="color"></button>`).join('')}
    <button class="sw" data-c="#ffffff" style="background:#fff" aria-label="eraser">🧽</button></div>
    <button class="roundbtn sz" aria-label="Brush size"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="currentColor"/></svg></button>
    <button class="roundbtn clr" aria-label="Clear"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
    <button class="btn-big save" style="flex:none;width:150px;height:58px;font-size:22px">Save</button></div>`;
  document.body.append(d);
  const cv = d.querySelector('canvas'), ctx = cv.getContext('2d');
  const fit = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); const img = dirty ? cv.toDataURL() : null; cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, r.width, r.height); if (img) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, r.width, r.height); im.src = img; } };
  requestAnimationFrame(fit);
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = (e) => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); dot(last); };
  cv.onpointermove = (e) => { if (!drawing) return; const p = pos(e); ctx.strokeStyle = color; ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; dirty = true; };
  cv.onpointerup = () => (drawing = false);
  const dot = (p) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p[0], p[1], size / 2, 0, 7); ctx.fill(); dirty = true; };
  d.querySelectorAll('.sw').forEach((b) => (b.onclick = () => { color = b.dataset.c; d.querySelectorAll('.sw').forEach((x) => x.classList.toggle('on', x === b)); audio.sfx('tap'); }));
  d.querySelector('.sz').onclick = () => { size = size === 14 ? 28 : size === 28 ? 6 : 14; audio.sfx('pop'); };
  d.querySelector('.clr').onclick = () => { dirty = false; fit(); audio.sfx('whoosh'); };
  d.querySelector('.x').onclick = () => d.remove();
  d.querySelector('.save').onclick = () => {
    if (!dirty) { d.remove(); return; }
    const out = document.createElement('canvas'); const r = cv.getBoundingClientRect(); const sc = Math.min(1, 640 / r.width);
    out.width = r.width * sc; out.height = r.height * sc; out.getContext('2d').drawImage(cv, 0, 0, out.width, out.height);
    const list = store.get('drawings', []); list.push({ src: out.toDataURL('image/jpeg', 0.72), t: Date.now() });
    store.set('drawings', list.slice(-12));
    audio.sfx('tada'); say('What a beautiful picture! I put it on your castle wall.'); d.remove(); onSave && onSave();
  };
}
function openGallery() {
  const list = store.get('drawings', []);
  const g = el('div', { class: 'drawpad' });
  g.innerHTML = `<div class="tools" style="justify-content:flex-start"><button class="roundbtn x" aria-label="Close">${icon('back')}</button><b style="font-family:var(--font);font-size:26px">My Drawings</b></div>
    <div class="gallery">${list.length ? list.slice().reverse().map((d) => `<img src="${d.src}" alt="My drawing">`).join('') : '<p class="empty">Draw a picture and it will live here!</p>'}</div>`;
  document.body.append(g);
  g.querySelector('.x').onclick = () => g.remove();
}

// ---------- avatar maker ----------
const OUTFIT_NAMES = { princess: 'Princess', explorer: 'Explorer', fairy: 'Fairy', scientist: 'Scientist', mermaid: 'Mermaid', astronaut: 'Astronaut' };
export function openAvatarMaker(done, first) {
  let cfg = { ...DEFAULT_AVATAR, ...app.avatar };
  const m = el('div', { class: 'avatar-maker' });
  const mini = (c) => `<svg viewBox="-150 -430 300 440"><g>${drawCharacter('avatar', { avatar: c })}</g></svg>`;
  const render = () => {
    m.innerHTML = `<div class="shelf-head" style="padding:12px 12px 0"><button class="roundbtn back" aria-label="Done">${icon('back')}</button><h1 style="font-size:28px">This is me!</h1></div>
      <div class="preview"><svg viewBox="-200 -440 400 460"><g class="rig pose-wave"><g class="bob">${drawCharacter('avatar', { avatar: cfg })}</g></g></svg></div>
      <div class="opts">
        <div class="opt-row">${AVATAR_OPTIONS.outfit.map((o) => `<button data-k="outfit" data-v="${o}" class="${cfg.outfit === o ? 'on' : ''}" aria-label="${OUTFIT_NAMES[o]}">${mini({ ...cfg, outfit: o })}</button>`).join('')}</div>
        <div class="opt-row">${AVATAR_OPTIONS.style.map((o) => `<button data-k="style" data-v="${o}" class="${cfg.style === o ? 'on' : ''}" aria-label="hair ${o}">${mini({ ...cfg, style: o })}</button>`).join('')}</div>
        <div class="swatches">${AVATAR_OPTIONS.hair.map((c) => `<button class="sw ${cfg.hair === c ? 'on' : ''}" data-k="hair" data-v="${c}" style="background:${c}" aria-label="hair color"></button>`).join('')}</div>
        <div class="swatches">${AVATAR_OPTIONS.skin.map((c) => `<button class="sw ${cfg.skin === c ? 'on' : ''}" data-k="skin" data-v="${c}" style="background:${c}" aria-label="skin color"></button>`).join('')}</div>
        <button class="btn-big ok" style="width:100%;margin-top:10px">${icon('star')} Done</button>
      </div>`;
    m.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
      cfg = { ...cfg, [b.dataset.k]: b.dataset.v }; audio.sfx('sparkle');
      if (b.dataset.k === 'outfit') say(OUTFIT_NAMES[b.dataset.v] + '!', 'twinkle');
      const y = m.querySelector('.opts').scrollTop; render(); m.querySelector('.opts').scrollTop = y;
    }));
    const fin = () => { store.set('avatar', cfg); audio.sfx('magic'); m.remove(); done && done(); };
    m.querySelector('.ok').onclick = fin; m.querySelector('.back').onclick = fin;
  };
  document.body.append(m); render();
  if (first) toast('Let your child choose how they look!');
}
