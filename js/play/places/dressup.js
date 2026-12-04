// Princess Dress-Up Studio (free play). Choose a doll (Princess Bella or a doll that looks like
// the child's avatar), then dresses, colors, patterns, hair, shoes, crowns, wings and extras.
// Every change is a little magic transformation with the clothing word spoken aloud.
// Praise is for choices and creativity, never for looks. Outfits are saved only on this device.
import { css } from '../kit.js';
import { store } from '../../util.js';
import { audio } from '../../audio.js';
import { app } from '../../app.js';
import { INK, star } from '../../art/characters.js';
import { drawEnvironment } from '../../art/backgrounds.js';
import { drawDoll, describe, DEFAULT_DOLL, DRESSES, PATTERNS, COLORS, PCOLORS, HAIRSTYLES, HAIRCOLORS, SKINS, SHOES, SHOECOLORS, CROWNS, WINGS, EXTRAS, patternDef, shoePart, crownPart, wingsPart, extraPart } from '../art/wardrobe.js';

const HAIRNAMES = ['dark brown', 'brown', 'chestnut', 'light brown', 'golden', 'black', 'red', 'pink', 'purple'];
const STAGES = { castle: 'the castle ballroom', garden: 'the garden party', ocean: 'under the sea', snow: 'the snowy ball' };
const TABS = [
  ['dress', 'Dresses'], ['pattern', 'Patterns'], ['hair', 'Hair'], ['shoes', 'Shoes'], ['crown', 'Crowns'], ['wings', 'Wings'], ['extras', 'Extras'], ['stage', 'Places'], ['saved', 'My outfits'],
];
const CHALLENGES = [
  { ask: 'Can you find stripes?', test: (c) => c.pattern === 'stripes', yes: 'Stripes! Lines and lines and lines!' },
  { ask: 'Can you choose boots?', test: (c) => c.shoes === 'boots', yes: 'Boots! Boots keep our feet warm and dry.' },
  { ask: 'Can you put on some wings?', test: (c) => c.wings !== 'none', yes: 'Wings! Flap, flap, flap!' },
  { ask: 'Can you choose a blue dress?', test: (c) => c.color === '#8cc8ff' || c.color === '#5a6fd6', yes: 'Blue! Like the sky and the sea.' },
  { ask: 'Can you make the shoes the same color as the dress?', test: (c) => SHOECOLORS[c.shoeColor] && SHOECOLORS[c.shoeColor] === COLORS[c.color], yes: 'They match! The same color!' },
  { ask: 'Can you find a tiara?', test: (c) => c.crown === 'tiara', yes: 'A tiara! It sparkles in the light.' },
  { ask: 'Can you make a pattern with hearts?', test: (c) => c.pattern === 'hearts', yes: 'Hearts, hearts, hearts! A heart pattern.' },
];
const CREATIVE = ['What a creative idea!', 'I love your choice!', 'Great mixing!', 'Ooh, a fun idea!', 'You are a super designer!'];

css('dressup', `
.game[data-game="dressup"] .g-tray { flex-direction: column; flex-wrap: nowrap; align-items: stretch; min-width: 0; gap: 6px; padding-top: 6px; }
.dz-row { display: flex; gap: 8px; overflow-x: auto; width: 100%; min-width: 0; max-width: 100%; padding: 4px 4px 6px; scrollbar-width: none; }
.dz-row::-webkit-scrollbar { display: none; }
.dz-row.tabs { gap: 5px; justify-content: safe center; } .dz-row.tabs button { width: 44px; height: 44px; padding: 1px; border-radius: 16px; border-width: 3px; box-shadow: 0 3px 0 var(--ink); }
.dz-row button { flex: none; }
.dz-row button.sw { width: 52px; height: 52px; margin-top: 6px; }
.dz-row button.big { width: 74px; height: 74px; }
.doll .wing-l, .doll .wing-r { animation-duration: 1.1s; }
.doll.spinning .bob { animation: none; }
@media (max-height: 520px) and (orientation: landscape) {
  .game[data-game="dressup"] .g-tray { flex-direction: row !important; align-items: center; padding-top: 4px; }
  .game[data-game="dressup"] .dz-row { flex: 1 1 0; width: auto; padding: 2px; gap: 5px; }
  .game[data-game="dressup"] .dz-row button { width: 44px; height: 44px; margin-top: 0; }
}
`);

export default {
  levels: [{ name: 'Dress-Up Studio' }],
  async play(g) {
    const av = app.avatar;
    const model = await g.menu([
      { id: 'bella', label: 'Princess Bella', art: `<g transform="translate(0 76) scale(.4)">${drawDoll(DEFAULT_DOLL)}</g>` },
      { id: 'me', label: 'A doll like me', art: `<g transform="translate(0 76) scale(.4)">${drawDoll(meDoll(av))}</g>` },
    ], 'Welcome to the Dress-Up Studio! Who shall we dress up today?', 'twinkle');
    const who = model === 'bella' ? 'Bella' : '{name}';
    let cfg = model === 'bella' ? { ...DEFAULT_DOLL } : meDoll(av);
    let stage = 'castle', tab = 'dress', changes = 0, challenge = null, busy = false;

    g.setEnv(stage);
    const podium = g.sprite(`<ellipse rx="230" ry="46" fill="#fff6c2" stroke="${INK}" stroke-width="5"/><ellipse cy="-8" rx="200" ry="32" fill="#ffe8a8" stroke="none"/>`, { x: 600, y: 812, layer: 'back' });
    const doll = g.sprite(dollMarkup(cfg), { x: 600, y: 800, s: 1.25 });
    const helper = g.addActor('twinkle', { x: 360, y: 360, s: 0.42 });
    const btn = (art, x, y) => g.sprite(`<circle r="58" fill="#fff" stroke="${INK}" stroke-width="6"/>${art}`, { x, y, r: 70, layer: 'front' });
    const showBtn = btn(`<g transform="scale(1.1)">${star(0, 0, 34, '#ffd65a', `stroke="${INK}" stroke-width="5"`)}</g>`, 860, 200);
    const saveBtn = btn(`<path d="M0 30 C-44 0 -26 -34 0 -14 C26 -34 44 0 0 30Z" fill="#ff6fa5" stroke="${INK}" stroke-width="5"/>`, 860, 350);
    showBtn.anim('pulse');
    podium.place();

    const talk = (text, o) => { audio.stopSpeech(); g.say('twinkle', text.replace('{who}', who), o).catch(() => {}); };
    const renderTray = () => g.tray(`<div class="dz-row tabs">${TABS.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}" aria-label="${label}">${tabIcon(id)}</button>`).join('')}</div>
      <div class="dz-row items">${itemsFor(tab, cfg)}</div>`, onTray);
    const onTray = (b) => {
      if (b.dataset.tab) { tab = b.dataset.tab; audio.sfx('tap'); renderTray(); talk(TABS.find((t) => t[0] === tab)[1] + '!'); const row = g.trayEl.querySelector('.items'); if (row) row.scrollLeft = 0; return; }
      const { k, v } = b.dataset;
      if (k === 'stage') return setStage(v);
      if (k === 'load') { const o = store.get('pg:outfits', [])[+v]; if (o) change({ ...o }, 'load'); return; }
      if (k === 'extras') { const ex = cfg.extras.includes(v) ? cfg.extras.filter((x) => x !== v) : [...cfg.extras, v]; return change({ ...cfg, extras: ex }, 'extras', v); }
      change({ ...cfg, [k]: v }, k, v);
    };

    async function change(next, key, val) {
      if (busy) return; busy = true;
      try {
        const prev = cfg; cfg = next; changes++;
        audio.sfx(key === 'shoes' || key === 'shoeColor' ? 'zip' : 'magic');
        doll.g.querySelector('.doll').classList.add('spinning');
        let swapped = false;
        await g.tween(0.55, (t) => { doll.flip = Math.cos(t * Math.PI * 2); if (!swapped && t >= 0.25) { swapped = true; doll.draw(dollMarkup(cfg)); doll.g.querySelector('.doll').classList.add('spinning'); } doll.place(); });
        doll.flip = 1; doll.place(); doll.g.querySelector('.doll').classList.remove('spinning');
        g.fx('sparkle', 600, 560, 16); g.fx('stars', 600, 420, 8);
        renderTray();
        talk(sayFor(key, val, cfg, prev) + (Math.random() < 0.3 ? ' ' + g.pick(CREATIVE) : ''));
        helper.act('cheer', 0.9).catch(() => {});
        if (challenge && challenge.test(cfg)) { const c = challenge; challenge = null; await g.wait(1.6); audio.sfx('correct'); g.fx('confetti', 600, 300); talk(`You did it! ${c.yes}`, { expr: 'excited' }); }
        else if (!challenge && changes % 6 === 5) { challenge = g.pick(CHALLENGES.filter((c) => !c.test(cfg))); if (challenge) { await g.wait(1.8); g.current = { who: 'twinkle', text: challenge.ask }; talk(challenge.ask); } }
      } catch (e) { if (e !== 'exit') console.error(e); } finally { busy = false; }
    }
    function setStage(v) {
      stage = v; g.setEnv(v); audio.sfx('whoosh'); g.fx('sparkle', 600, 300, 20); renderTray();
      audio.playTheme({ castle: 'princess', garden: 'kitty', ocean: 'ocean', snow: 'bedtime' }[v]);
      talk(`Off to ${STAGES[v]}!`);
    }

    // Show time: runway walk with lights and applause, then a natural stopping point.
    showBtn.g.addEventListener('pointerdown', async (e) => {
      e.stopPropagation(); if (busy) return; busy = true;
      try {
        g.clearTray(); showBtn.g.style.display = saveBtn.g.style.display = 'none';
        const lights = [380, 820].map((x, i) => g.sprite(`<g class="spot" style="animation-delay:-${i * 2}s"><path d="M0 0 L-140 760 L140 760Z" fill="#fff6c2" opacity=".35" stroke="none"/></g>`, { x, y: -60, layer: 'back' }));
        const gr = audio.groove('bouncy'); g.cleanups.push(() => gr.stop());
        await g.say('twinkle', `It is show time! Here comes ${who}, wearing ${describe(cfg)}!`);
        const rig = doll.g.querySelector('.doll');
        const walk = async (x) => { rig.setAttribute('class', 'rig pose-walk doll'); doll.flip = x > doll.x ? 1 : -1; await doll.to({ x }, 1.4); doll.flip = 1; doll.place(); rig.setAttribute('class', 'rig pose-idle doll'); };
        const twirl = async () => { rig.classList.add('spinning'); audio.sfx('twinkle'); await g.tween(0.9, (t) => { doll.flip = Math.cos(t * Math.PI * 4); doll.place(); }); doll.flip = 1; doll.place(); rig.classList.remove('spinning'); g.fx('sparkle', doll.x, 520, 12); };
        await walk(780); await twirl(); await walk(420); await twirl(); await walk(600);
        rig.setAttribute('class', 'rig pose-bow doll'); audio.sfx('clap'); setTimeout(() => audio.sfx('clap'), 400); setTimeout(() => audio.sfx('clap'), 800);
        g.fx('confetti', 600, 300); g.fx('hearts', 600, 450);
        helper.pose('clap');
        await g.say('twinkle', 'Clap, clap, clap! What a show! You designed it all by yourself.', { expr: 'excited' });
        rig.setAttribute('class', 'rig pose-idle doll'); helper.pose('idle');
        gr.stop(); lights.forEach((l) => l.remove('none'));
        await g.offerBreak('twinkle', 'That was a wonderful show! Do you want to keep designing, or are you all done?');
        showBtn.g.style.display = saveBtn.g.style.display = '';
        renderTray(); g.music('princess');
      } catch (e2) { if (e2 !== 'exit') console.error(e2); } finally { busy = false; }
    });
    saveBtn.g.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const list = store.get('pg:outfits', []); list.push({ ...cfg, t: Date.now() }); store.set('pg:outfits', list.slice(-6));
      audio.sfx('tada'); g.fx('hearts', saveBtn.x, saveBtn.y); saveBtn.set({ s: 1.2 }); saveBtn.to({ s: 1 }, 0.3).catch(() => {});
      if (tab === 'saved') renderTray();
      talk('I saved your outfit! Find it in My outfits.');
    });

    renderTray();
    await g.instruct('twinkle', `Let us design an outfit for ${who}! Tap the pictures at the bottom to try dresses, shoes, crowns and wings. Tap the big star for the show.`,
      { ar: 'اختاري الفستان والحذاء والتاج والأجنحة، ثم اضغطي على النجمة للعرض' });
    await g.hold(() => {}); // free play until the child leaves
  },
};

function meDoll(av) { return { ...DEFAULT_DOLL, skin: av.skin || DEFAULT_DOLL.skin, hair: av.hair || DEFAULT_DOLL.hair, style: av.style || 'long', dress: 'fairy', color: '#ff9fc4', pattern: 'hearts', pcolor: '#ffffff', crown: 'flowers', shoes: 'ballet', shoeColor: '#c9a7f5' }; }
const dollMarkup = (c) => `<g class="rig pose-idle doll"><g class="bob">${drawDoll(c)}</g></g>`;
const mini = (c, vb = '-130 -380 260 390') => `<svg viewBox="${vb}">${drawDoll(c)}</svg>`;

function sayFor(key, v, c, prev) {
  switch (key) {
    case 'dress': return `A ${COLORS[c.color] || ''} ${DRESSES[v]}!`;
    case 'color': return `${cap(COLORS[v])}!${prev && COLORS[prev.color] !== COLORS[v] && Math.random() < 0.4 ? ' You picked my favorite color!' : ''}`;
    case 'pattern': return v === 'plain' ? 'Plain, with no pattern.' : `${cap(v)}! A ${v} pattern.`;
    case 'pcolor': return `${cap(PCOLORS[v])} ${c.pattern === 'plain' ? 'pattern color' : c.pattern}!`;
    case 'style': return `${cap(HAIRSTYLES[v])}!`;
    case 'hair': return `${cap(HAIRNAMES[HAIRCOLORS.indexOf(v)] || 'new')} hair!`;
    case 'skin': return 'Every color of skin is lovely and special.';
    case 'shoes': return `${cap(SHOES[v])}! Shoes go on our feet.`;
    case 'shoeColor': return `${cap(SHOECOLORS[v])} ${SHOES[c.shoes]}!`;
    case 'crown': return v === 'none' ? 'No crown today.' : `A ${CROWNS[v]}! It goes on the head.`;
    case 'wings': return v === 'none' ? 'No wings today.' : `${cap(WINGS[v])}!`;
    case 'extras': return c.extras.includes(v) ? `A ${EXTRAS[v]}!` : `No more ${EXTRAS[v]}.`;
    case 'load': return 'Here is your saved outfit!';
    default: return 'Ta-da!';
  }
}
const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

function tabIcon(id) {
  const svg = (inner, vb = '-60 -60 120 120') => `<svg viewBox="${vb}">${inner}</svg>`;
  const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
  switch (id) {
    case 'dress': return svg(`<path d="M-16 -44 H16 L22 -14 L46 44 H-46 L-22 -14Z" fill="#c9a7f5" ${S}/>`);
    case 'pattern': return svg(`<rect x="-40" y="-40" width="80" height="80" rx="14" fill="#ff9fc4" ${S}/><circle cx="-16" cy="-16" r="8" fill="#fff"/><circle cx="16" cy="16" r="8" fill="#fff"/><circle cx="16" cy="-16" r="8" fill="#fff"/><circle cx="-16" cy="16" r="8" fill="#fff"/>`);
    case 'hair': return svg(`<circle r="40" fill="#7a4630" ${S}/><circle cy="10" r="28" fill="#ffdcc2" ${S}/>`);
    case 'shoes': return svg(shoePart('slippers', '#ff7aa8', 1), '-10 -40 60 50');
    case 'crown': return svg(crownPart('crown'), '-48 -372 96 70');
    case 'wings': return svg(wingsPart('butterfly'), '-140 -300 280 220');
    case 'extras': return svg(extraPart('wand').replace('M64 -122', 'M70 -130'), '50 -230 80 120');
    case 'stage': return svg(`<rect x="-46" y="-40" width="92" height="80" rx="10" fill="#9fdcff" ${S}/><path d="M-44 20 Q0 -10 44 20 V40 H-44Z" fill="#8fe3b0" ${S}/><circle cx="20" cy="-16" r="10" fill="#ffd65a"/>`);
    case 'saved': return svg(`<path d="M0 36 C-56 0 -34 -44 0 -18 C34 -44 56 0 0 36Z" fill="#ff6fa5" ${S}/>`);
  }
  return '';
}

function itemsFor(tab, c) {
  const on = (b) => (b ? 'on' : '');
  switch (tab) {
    case 'dress': return Object.keys(DRESSES).map((d) => `<button class="big ${on(c.dress === d)}" data-k="dress" data-v="${d}" aria-label="${DRESSES[d]}">${mini({ ...c, dress: d, wings: 'none', extras: [] }, '-120 -230 240 240')}</button>`).join('')
      + Object.keys(COLORS).map((col) => `<button class="sw ${on(c.color === col)}" style="background:${col}" data-k="color" data-v="${col}" aria-label="${COLORS[col]}"></button>`).join('');
    case 'pattern': return Object.keys(PATTERNS).map((p) => { const pd = patternDef(p, c.color, c.pcolor); return `<button class="big ${on(c.pattern === p)}" data-k="pattern" data-v="${p}" aria-label="${p}"><svg viewBox="-40 -40 80 80">${pd.defs}<rect x="-34" y="-34" width="68" height="68" rx="12" fill="${pd.fill}" stroke="${INK}" stroke-width="4"/></svg></button>`; }).join('')
      + Object.keys(PCOLORS).map((col) => `<button class="sw ${on(c.pcolor === col)}" style="background:${col}" data-k="pcolor" data-v="${col}" aria-label="${PCOLORS[col]}"></button>`).join('');
    case 'hair': return Object.keys(HAIRSTYLES).map((h) => `<button class="big ${on(c.style === h)}" data-k="style" data-v="${h}" aria-label="${HAIRSTYLES[h]}">${mini({ ...c, style: h, crown: 'none', extras: [], wings: 'none' }, '-110 -350 220 260')}</button>`).join('')
      + HAIRCOLORS.map((col, i) => `<button class="sw ${on(c.hair === col)}" style="background:${col}" data-k="hair" data-v="${col}" aria-label="${HAIRNAMES[i]} hair"></button>`).join('')
      + SKINS.map((col) => `<button class="sw ${on(c.skin === col)}" style="background:${col}" data-k="skin" data-v="${col}" aria-label="skin color"></button>`).join('');
    case 'shoes': return Object.keys(SHOES).map((s) => `<button class="big ${on(c.shoes === s)}" data-k="shoes" data-v="${s}" aria-label="${SHOES[s]}"><svg viewBox="-56 -74 112 84">${shoePart(s, c.shoeColor, -1)}${shoePart(s, c.shoeColor, 1)}</svg></button>`).join('')
      + Object.keys(SHOECOLORS).map((col) => `<button class="sw ${on(c.shoeColor === col)}" style="background:${col}" data-k="shoeColor" data-v="${col}" aria-label="${SHOECOLORS[col]} shoes"></button>`).join('');
    case 'crown': return Object.keys(CROWNS).map((k) => `<button class="big ${on(c.crown === k)}" data-k="crown" data-v="${k}" aria-label="${CROWNS[k]}"><svg viewBox="-64 -372 128 100"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${k === 'none' ? noneMark(0, -322) : crownPart(k)}</g></svg></button>`).join('');
    case 'wings': return Object.keys(WINGS).map((k) => `<button class="big ${on(c.wings === k)}" data-k="wings" data-v="${k}" aria-label="${WINGS[k]}"><svg viewBox="-150 -300 300 230"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">${k === 'none' ? noneMark(0, -190, 2.4) : wingsPart(k)}</g></svg></button>`).join('');
    case 'extras': { const vb = { necklace: '-40 -220 80 60', wand: '50 -230 80 120', bag: '-90 -160 60 80', bow: '10 -350 70 70', glasses: '-50 -280 100 60' };
      return Object.keys(EXTRAS).map((k) => `<button class="big ${on(c.extras.includes(k))}" data-k="extras" data-v="${k}" aria-label="${EXTRAS[k]}"><svg viewBox="${vb[k]}"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${extraPart(k)}</g></svg></button>`).join(''); }
    case 'stage': return Object.keys(STAGES).map((s) => `<button class="big" data-k="stage" data-v="${s}" aria-label="${STAGES[s]}"><svg viewBox="100 150 1000 700" preserveAspectRatio="xMidYMid slice">${drawEnvironment(s, {})}</svg></button>`).join('');
    case 'saved': { const list = store.get('pg:outfits', []);
      return list.length ? list.map((o, i) => `<button class="big" data-k="load" data-v="${i}" aria-label="saved outfit ${i + 1}">${mini(o)}</button>`).join('') : `<span style="font-family:var(--font);font-size:18px;padding:12px">Tap the pink heart to save an outfit!</span>`; }
  }
  return '';
}
const noneMark = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="26" fill="#fff"/><path d="M-16 -16 L16 16" stroke-width="6"/></g>`;
