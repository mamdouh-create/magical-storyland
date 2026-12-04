// Fairy's Dance Party (movement). Everything here is done with the whole body, away from the
// screen: dance along with cues and counts, freeze dance, clap along, sing along, stretch and calm
// with Puffy, and play instruments. No camera, no movement tracking, nothing is scored.
import { css } from '../kit.js';
import { audio } from '../../audio.js';
import { INK, star } from '../../art/characters.js';
import { SONGS } from '../../content/songs.js';

const BPM = { bright: 108, bouncy: 120, gentle: 84, dreamy: 66, march: 112 };
const SK = `stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
// little stick-figure move pictures (head at 0,-60)
const fig = (arms, legs = 'M0 20 L-22 64 M0 20 L22 64', extra = '') => `<g ${SK}><circle cy="-48" r="18" fill="#ffd1e3"/><path d="M0 -30 V20"/><path d="${arms}"/><path d="${legs}"/>${extra}</g>`;
const MOVES = [
  { id: 'up', cue: 'Arms up high! Reach for the stars!', pose: 'cheer', sfx: 'twinkle', art: fig('M0 -18 L-30 -70 M0 -18 L30 -70') + star(-36, -82, 12, '#ffd65a', `stroke="${INK}" stroke-width="3"`) },
  { id: 'spin', cue: 'Spin around, slowly!', pose: 'spin', sfx: 'whoosh', art: fig('M0 -18 L-36 -4 M0 -18 L36 -4') + `<path d="M-50 80 A50 18 0 1 0 50 80" ${SK} stroke-width="4" stroke-dasharray="8 8"/>` },
  { id: 'jump', cue: 'Jump, jump, jump!', pose: 'jump', sfx: 'boing', art: `<g transform="translate(0 -14)">${fig('M0 -18 L-30 -50 M0 -18 L30 -50', 'M0 20 L-20 50 L-10 64 M0 20 L20 50 L10 64')}</g><path d="M-40 84 H40" ${SK} stroke-width="4"/>` },
  { id: 'stomp', cue: 'Stomp your feet! Stomp, stomp!', pose: 'walk', sfx: 'drum', art: fig('M0 -18 L-30 10 M0 -18 L30 10', 'M0 20 L-24 44 L-24 66 M0 20 L18 64') + `<path d="M-48 70 l-10 6 M-40 76 l-4 10" ${SK} stroke-width="4"/>` },
  { id: 'wiggle', cue: 'Wiggle, wiggle, wiggle!', pose: 'dance', sfx: 'shaker', art: `<g transform="rotate(-10)">${fig('M0 -18 L-34 -30 M0 -18 L34 -6')}</g><path d="M-50 0 q-8 10 0 20 M50 0 q8 10 0 20" ${SK} stroke-width="4"/>` },
  { id: 'wave', cue: 'Wave hello to a friend!', pose: 'wave', sfx: 'chime', art: fig('M0 -18 L-30 10 M0 -18 L30 -60') + `<path d="M44 -76 q10 6 6 18 M52 -60 q10 4 8 14" ${SK} stroke-width="4"/>` },
  { id: 'clap', cue: 'Clap your hands! Clap, clap!', pose: 'clap', sfx: 'clap', art: fig('M0 -18 L-6 -40 M0 -18 L6 -40') + `<path d="M-24 -54 l-10 -8 M24 -54 l10 -8 M0 -70 v-12" ${SK} stroke-width="4"/>` },
  { id: 'march', cue: 'March in place! Knees up high!', pose: 'walk', sfx: 'drum', art: fig('M0 -18 L-26 12 M0 -18 L26 -10', 'M0 20 L-20 40 L0 48 M0 20 L18 64') },
];
const SING = ['alphabet-parade', 'count-to-ten', 'rainbow-colors', 'shape-song', 'animal-sounds', 'sharing-song', 'days-of-week', 'ocean-friends', 'wash-hands'];
const PENTA = [['C5', '#ff5a6e'], ['D5', '#ffa94d'], ['E5', '#ffd65a'], ['G5', '#6fd38a'], ['A5', '#8cc8ff'], ['C6', '#9b6fe0']];
const PIANO = [['C5', 'C', '#ff8fc0'], ['D5', 'D', '#ffb27a'], ['E5', 'E', '#ffe07a'], ['F5', 'F', '#9fe6a8'], ['G5', 'G', '#9fd8ff'], ['A5', 'A', '#c9a7f5']];
const TUNE = ['C5', 'D5', 'E5', 'C5', 'E5', 'F5', 'G5', 'G5', 'A5', 'G5', 'E5', 'C5'];

css('dance', `
.game.dc-freeze .rig, .game.dc-freeze .rig *, .game.dc-freeze .spot { animation-play-state: paused !important; }
.dc-beat circle.on { fill: #ffd65a; }
.dc-press { transition: transform .08s; }
`);

export default {
  levels: [{ name: "Fairy's Dance Party" }],
  async play(g) {
    const tw = g.addActor('twinkle', { x: 600, y: 560, s: 0.85 });
    let gr = null, temp = [];
    const groove = (name) => { gr?.stop(); gr = audio.groove(name); return 60 / BPM[name]; };
    const stopGroove = () => { gr?.stop(); gr = null; };
    g.cleanups.push(() => gr?.stop());
    const keep = (x) => { temp.push(x); return x; };
    const clear = () => { temp.forEach((x) => (x.remove ? x.remove('none') : x())); temp = []; tw.x = 600; tw.y = 560; tw.s = 0.85 * 0.75 / 0.8; tw.pose('float'); tw.place(); stopGroove(); g.music('stage'); g.clearTray(); };
    const lights = () => [360, 840].forEach((x, i) => keep(g.sprite(`<g class="spot" style="animation-delay:-${i * 2}s"><path d="M0 0 L-150 820 L150 820Z" fill="#fff6c2" opacity=".25" stroke="none"/></g>`, { x, y: -60, layer: 'back' })));
    const friends = (poseName = 'idle') => ['bella', 'bunny'].map((id, i) => { const a = g.addActor(id, { x: i ? 840 : 360, y: 840, s: 0.5, pose: poseName }); temp.push(() => a.remove()); return a; });
    const card = (art, word) => keep(g.sprite(`<rect x="-120" y="-110" width="240" height="220" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/><g transform="translate(0 -6) scale(1.05)">${art}</g>`, { x: 470, y: 190, s: 0.9, pop: true, layer: 'ui' }));
    const bigNum = (n, x = 600, y = 380) => { const sp = g.sprite(`<text text-anchor="middle" dominant-baseline="central" font-family="var(--font), sans-serif" font-weight="800" font-size="120" fill="#fff6a8" stroke="${INK}" stroke-width="7" paint-order="stroke">${n}</text>`, { x, y, s: 0.6, layer: 'fx' }); sp.to({ s: 1.1 }, 0.25).catch(() => {}); setTimeout(() => sp.remove('none'), 450); };

    // ---------------- activities ----------------
    async function danceAlong() {
      lights(); const fr = friends();
      await g.instruct('twinkle', 'Stand up and find some space! Put the phone down where you can see it, then do the moves with me.', { ar: 'قفي وابحثي عن مكان واسع، ثم ارقصي معي' });
      const beat = groove('bouncy');
      const list = g.shuffle(MOVES).slice(0, 6);
      for (const m of list) {
        const c = card(m.art);
        await g.say('twinkle', m.cue);
        [tw, ...fr].forEach((a) => a.pose(m.pose));
        for (let i = 1; i <= 8; i++) { bigNum(i, 760, 190); if (i % 2 || m.id === 'clap' || m.id === 'stomp') audio.sfx(m.sfx); if (i === 1 || i === 5) g.fx('sparkle', 600, 420, 6); await g.wait(beat); }
        [tw, ...fr].forEach((a) => a.pose('idle')); tw.pose('float');
        c.remove();
      }
      [tw, ...fr].forEach((a) => a.pose('cheer'));
      await g.celebrate('twinkle', 'What a dance! Your body worked so hard. Shake it out and take a big breath.');
    }

    async function freezeDance() {
      lights(); const fr = friends();
      await g.instruct('twinkle', 'Freeze dance! Dance when the music plays. When the music stops, freeze like a statue!', { ar: 'ارقصي مع الموسيقى، وعندما تتوقف، تجمّدي مثل التمثال' });
      const ice = keep(g.sprite(`<g stroke="${INK}" stroke-width="5" stroke-linecap="round"><circle r="80" fill="#cfeeff"/><path d="M0 -60 V60 M-52 -30 L52 30 M-52 30 L52 -30" stroke="#5ab0ff" stroke-width="9"/></g>`, { x: 600, y: 200, layer: 'ui' }));
      ice.g.style.display = 'none';
      const names = ['Wiggle!', 'Hop like a bunny!', 'Twirl!', 'Shake your hands!', 'Bounce!'];
      for (let r = 0; r < 5; r++) {
        groove(r % 2 ? 'bright' : 'bouncy'); g.wrap.classList.remove('dc-freeze');
        [tw, ...fr].forEach((a) => a.pose('dance')); ice.g.style.display = 'none';
        g.say('twinkle', names[r]).catch(() => {});
        await g.wait(g.rand(4, 7));
        stopGroove(); audio.sfx('snap'); g.wrap.classList.add('dc-freeze'); ice.g.style.display = ''; ice.set({ s: 0.3 }); ice.to({ s: 1 }, 0.3).catch(() => {});
        await g.say('twinkle', 'Freeze!', { expr: 'surprised' });
        await g.wait(2.5);
        g.wrap.classList.remove('dc-freeze');
        if (r < 4) { audio.sfx('giggle'); await g.say('twinkle', g.pick(['Great statue!', 'So still!', 'Wow, you froze!', 'Ready? Dance again!'])); }
      }
      g.wrap.classList.remove('dc-freeze'); ice.remove('none');
      [tw, ...fr].forEach((a) => a.pose('cheer'));
      await g.celebrate('twinkle', 'You are a freeze dance champion! Great listening!');
    }

    async function clapAlong() {
      const fr = friends('clap'); fr.forEach((a) => a.pose('idle'));
      const beats = keep(g.sprite(`<g class="dc-beat" stroke="${INK}" stroke-width="6">${[0, 1, 2, 3].map((i) => `<circle cx="${(i - 1.5) * 150}" r="56" fill="#fff"/>`).join('')}</g>`, { x: 600, y: 230, layer: 'ui' }));
      const circles = [...beats.g.querySelectorAll('circle')];
      await g.instruct('twinkle', 'Clap along! Clap your hands when a circle lights up. Listen to the beat!', { ar: 'صفّقي عندما تضيء الدائرة' });
      const beat = groove('march');
      const PAT = [
        { say: 'Clap, clap, clap, clap!', p: [1, 1, 1, 1] },
        { say: 'Clap, clap, rest, clap!', p: [1, 1, 0, 1] },
        { say: 'Clap, rest, clap, rest!', p: [1, 0, 1, 0] },
        { say: 'Now pat your knees: pat, pat, clap, clap!', p: [2, 2, 1, 1] },
        { say: 'Clap, clap, clap, and shout hooray!', p: [1, 1, 1, 3] },
      ];
      for (const pt of PAT) {
        await g.say('twinkle', pt.say);
        for (let bar = 0; bar < 3; bar++) for (let i = 0; i < 4; i++) {
          const v = pt.p[i]; circles.forEach((c, k) => { c.classList.toggle('on', k === i); c.setAttribute('fill', k === i ? (v ? '#ffd65a' : '#e8e2f5') : '#fff'); });
          if (v) { audio.sfx(v === 2 ? 'drum' : v === 3 ? 'tada' : 'clap'); [tw, ...fr].forEach((a) => a.pose(v === 3 ? 'cheer' : 'clap')); g.fx('sparkle', 600 + (i - 1.5) * 150, 230, 5); }
          else [tw, ...fr].forEach((a) => a.pose('idle'));
          await g.wait(beat);
        }
      }
      circles.forEach((c) => c.setAttribute('fill', '#fff'));
      [tw, ...fr].forEach((a) => a.pose('cheer'));
      await g.celebrate('twinkle', 'You kept the beat! Clap, clap, hooray!');
    }

    async function singAlong(songId) {
      let id = songId;
      if (!id) {
        const list = SING.map((s) => SONGS.find((x) => x.id === s)).filter(Boolean).slice(0, 6);
        id = await g.menu(list.map((s) => ({ id: s.id, label: s.title, art: songArt(s) })), 'Which song shall we sing?', 'twinkle');
      }
      const song = SONGS.find((s) => s.id === id); if (!song) return;
      lights();
      const singers = (song.singers || ['twinkle']).filter((x) => x !== 'twinkle').slice(0, 2).map((sid, i) => { const a = g.addActor(sid, { x: i ? 840 : 360, y: 840, s: 0.5 }); if (a) temp.push(() => a.remove()); return a; }).filter(Boolean);
      const who = [tw, ...singers];
      await g.instruct('twinkle', `${song.title}! Sing with us, and dance if you like!`, { ar: 'غنّي معنا وارقصي' });
      const beat = groove(song.groove || 'bright');
      let prop = null;
      for (const [i, raw] of song.lines.entries()) {
        const line = typeof raw === 'string' ? { t: raw } : raw;
        const a = who[i % who.length];
        if (line.prop) { prop?.remove(); prop = keep(g.prop(line.prop.kind, line.prop.opts || {}, { x: 600, y: 250, s: line.prop.s || 0.9, pop: true, anim: 'bob', layer: 'ui' })); }
        if (line.sfx) audio.sfx(line.sfx);
        if (line.fx) g.fx(line.fx, 600, 300);
        who.forEach((x) => x.pose(line.pose || 'dance'));
        await g.say(a.id, line.t);
        await g.wait(beat * 2);
      }
      who.forEach((x) => x.pose('cheer'));
      await g.celebrate('twinkle', 'What beautiful singing! Take a bow!');
    }

    async function stretchCalm() {
      const puffy = g.addActor('puffy', { x: 820, y: 420, s: 0.7 }); temp.push(() => puffy.remove());
      tw.x = 380; tw.y = 520; tw.place();
      groove('dreamy');
      await g.instruct('puffy', 'Time to stretch and be calm with me, Puffy. Stand nice and tall.', { ar: 'لنتمدّد ونهدأ معاً' });
      const STR = [
        { say: 'Reach up high, high, high, like a tall tree.', pose: 'cheer' },
        { say: 'Bend down slowly and touch your toes.', pose: 'bow' },
        { say: 'Sway side to side, like grass in the wind.', pose: 'dance' },
        { say: 'Roll your shoulders, round and round.', pose: 'nod' },
        { say: 'Stand on one foot, like a flamingo. Wobble, wobble!', pose: 'shy' },
      ];
      for (const s of STR) { [tw, puffy].forEach((a) => a.pose(s.pose)); await g.say('puffy', s.say); await g.wait(4); }
      [tw, puffy].forEach((a) => a.pose('idle'));
      const ball = keep(g.sprite(`<circle r="100" fill="#cfe8ff" stroke="${INK}" stroke-width="6"/><circle r="60" fill="#fff" opacity=".6"/>`, { x: 600, y: 300, s: 0.6, layer: 'ui' }));
      await g.say('puffy', 'Now let us breathe together. Watch the cloud bubble.');
      for (let i = 0; i < 3; i++) {
        g.say('puffy', 'Breathe in...').catch(() => {}); await ball.to({ s: 1.4 }, 4);
        g.say('puffy', 'and breathe out.').catch(() => {}); await ball.to({ s: 0.6 }, 4);
      }
      puffy.pose('sleep'); tw.pose('sleep');
      await g.say('puffy', 'Your body feels calm and soft, like a cloud. Well done.');
    }

    async function instruments() {
      for (;;) {
        const pick = await g.menu([
          { id: 'xylo', label: 'Xylophone', art: `<g stroke="${INK}" stroke-width="4">${PENTA.map(([, c], i) => `<rect x="${-66 + i * 23}" y="${-40 + i * 6}" width="18" height="${80 - i * 12}" rx="5" fill="${c}"/>`).join('')}</g>` },
          { id: 'drums', label: 'Drums', art: drumArt(0.55) },
          { id: 'piano', label: 'Rainbow piano', art: `<g stroke="${INK}" stroke-width="4">${PIANO.map(([, , c], i) => `<rect x="${-66 + i * 22}" y="-36" width="22" height="72" rx="4" fill="${c}"/>`).join('')}</g>` },
          { id: 'back', label: 'Back to the party', art: `<g transform="scale(1.1)">${star(0, 0, 40, '#ffd65a', `stroke="${INK}" stroke-width="5"`)}</g>` },
        ], 'Choose an instrument to play!', 'twinkle');
        if (pick === 'back') return;
        await playInstrument(pick);
        clear();
      }
    }
    async function playInstrument(kind) {
      tw.x = 600; tw.y = 905; tw.s = 0.45; tw.place();
      let done; const held = g.hold((r) => { done = r; });
      const back = keep(g.sprite(`<circle r="56" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M-30 6 L0 -26 L30 6 V32 H-30Z" fill="#ffd65a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, { x: 880, y: 110, layer: 'ui' }));
      back.g.addEventListener('pointerdown', (e) => { e.stopPropagation(); audio.sfx('pop'); done(); });
      const press = (sp, fn) => sp.g.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (g.clock.cancelled) return; fn(); sp.set({ s: sp.s0 * 0.94 }); setTimeout(() => sp.set({ s: sp.s0 }), 120); tw.pose('dance'); clearTimeout(tw.tm); tw.tm = setTimeout(() => !g.clock.cancelled && tw.pose('float'), 900); });
      const note = (x, y, c) => { const n = g.sprite(`<path d="M-8 18 a12 9 -20 1 1 0 .1Z M4 16 V-26 Q18 -18 22 -6" fill="${c}" stroke="${INK}" stroke-width="4"/>`, { x, y, layer: 'fx' }); n.to({ y: y - 120, s: 1.4 }, 0.9).then(() => n.remove('none')).catch(() => {}); };
      if (kind === 'xylo') {
        g.instruct('twinkle', 'Tap the bars to play the xylophone. Short bars sing high, long bars sing low!', { ar: 'اضغطي على القطع لتعزفي' }).catch(() => {});
        PENTA.forEach(([n, c], i) => {
          const h = 380 - i * 34; const sp = keep(g.sprite(`<rect x="-58" y="${-h / 2 - 20}" width="116" height="${h + 40}" fill="#fff" opacity="0"/><rect x="-46" y="${-h / 2}" width="92" height="${h}" rx="18" fill="${c}" stroke="${INK}" stroke-width="6"/><circle cy="${-h / 2 + 26}" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cy="${h / 2 - 26}" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>`, { x: 315 + i * 114, y: 470, layer: 'mid' }));
          sp.s0 = 1; press(sp, () => { audio.tone(n, 'xylo', 0.8, 0.4); note(sp.x, 230, c); });
        });
        keep(g.sprite(`<path d="M-360 -150 L360 -110 M-360 150 L360 110" stroke="#c98d5e" stroke-width="16" stroke-linecap="round"/>`, { x: 600, y: 470, layer: 'back' }));
      } else if (kind === 'drums') {
        g.instruct('twinkle', 'Bang the drums! Boom, tap, tsss! Try the shaker and the triangle too.', { ar: 'اضربي على الطبول' }).catch(() => {});
        const DR = [
          ['kick', 600, 560, 1.35, () => audio.drumHit('kick', 0.8), 'big drum'], ['snare', 380, 470, 0.95, () => audio.drumHit('snare', 0.6), 'snare drum'],
          ['hat', 820, 430, 0.95, () => audio.drumHit('hat', 0.5), 'cymbal'], ['shaker', 360, 230, 0.9, () => audio.sfx('shaker'), 'shaker'], ['triangle', 820, 260, 0.9, () => audio.sfx('triangle'), 'triangle'],
        ];
        let said = new Set();
        DR.forEach(([k, x, y, s, fn, name]) => { const sp = keep(g.sprite(drumPiece(k), { x, y, s, layer: 'mid' })); sp.s0 = s; press(sp, () => { fn(); note(x, y - 90 * s, '#ffd65a'); if (!said.has(k)) { said.add(k); g.word(name, 'twinkle').catch(() => {}); } }); });
      } else {
        let follow = false, idx = 0;
        const keys = PIANO.map(([n, l, c], i) => { const sp = keep(g.sprite(`<rect x="-56" y="-190" width="112" height="380" rx="16" fill="${c}" stroke="${INK}" stroke-width="6"/><text y="150" text-anchor="middle" font-family="var(--font), sans-serif" font-weight="800" font-size="46" fill="${INK}">${l}</text>`, { x: 315 + i * 114, y: 520, layer: 'mid' })); sp.s0 = 1; sp.n = n; return sp; });
        const mark = keep(g.sprite(`<g class="pop-in">${star(0, 0, 30, '#ffd65a', `stroke="${INK}" stroke-width="4"`)}</g>`, { x: 0, y: 270, layer: 'fx', anim: 'bob' }));
        const glow = () => { keys.forEach((k) => k.glow(follow && k.n === TUNE[idx])); const k = keys.find((x) => x.n === TUNE[idx]); mark.g.style.display = follow ? '' : 'none'; if (k) mark.set({ x: k.x }); };
        glow();
        keys.forEach((k) => press(k, () => {
          audio.tone(k.n, 'piano', 0.7, 0.4); note(k.x, 280, '#ff8fc0');
          if (follow && k.n === TUNE[idx]) { idx++; if (idx >= TUNE.length) { follow = false; idx = 0; audio.sfx('tada'); g.fx('confetti', 600, 300); g.say('twinkle', 'You played the whole tune! Bravo!').catch(() => {}); } glow(); }
        }));
        const fb = keep(g.sprite(`<circle r="56" fill="#fff" stroke="${INK}" stroke-width="6"/>${star(0, 0, 30, '#ffd65a', `stroke="${INK}" stroke-width="4"`)}`, { x: 320, y: 110, layer: 'ui' }));
        fb.g.addEventListener('pointerdown', (e) => { e.stopPropagation(); follow = !follow; idx = 0; glow(); audio.sfx('magic'); g.say('twinkle', follow ? 'Follow the glowing keys to play a little tune!' : 'Free play! Make up your own song.').catch(() => {}); });
        g.instruct('twinkle', 'A rainbow piano! Tap the keys to play. Tap the star to follow the glowing keys.', { ar: 'اضغطي على المفاتيح لتعزفي' }).catch(() => {});
      }
      await held;
    }

    // ---------------- party menu ----------------
    g.music('stage');
    const from = g.opts?.fromStory;
    let first = from === 'sleepy-cloud' ? 'calm' : from === 'big-concert' ? 'instruments' : SONGS.some((s) => s.id === from) ? 'sing:' + from : null;
    let rounds = 0;
    for (;;) {
      let pick = first; first = null;
      if (!pick) {
        pick = await g.menu([
          { id: 'dance', label: 'Dance along', art: `<g transform="scale(.7)">${MOVES[0].art}</g>` },
          { id: 'freeze', label: 'Freeze dance', art: `<g stroke="${INK}" stroke-width="5"><circle r="50" fill="#cfeeff"/><path d="M0 -38 V38 M-33 -19 L33 19 M-33 19 L33 -19" stroke="#5ab0ff" stroke-width="7" stroke-linecap="round"/></g>` },
          { id: 'clap', label: 'Clap along', art: `<g transform="scale(.7)">${MOVES[6].art}</g>` },
          { id: 'sing', label: 'Sing along', art: `<g stroke="${INK}" stroke-width="5"><rect x="-14" y="-50" width="28" height="56" rx="14" fill="#c9a7f5"/><path d="M-26 -6 Q-26 26 0 26 Q26 26 26 -6 M0 26 V48 M-18 48 H18" fill="none" stroke-linecap="round"/></g>` },
          { id: 'calm', label: 'Stretch and calm', art: `<g stroke="${INK}" stroke-width="5"><path d="M-50 20 a26 26 0 0 1 14 -46 a34 34 0 0 1 62 0 a26 26 0 0 1 10 46Z" fill="#cfe8ff"/></g>` },
          { id: 'instruments', label: 'Play instruments', art: drumArt(0.6) },
        ], 'Welcome to the dance party! What shall we do?', 'twinkle');
      }
      if (pick === 'dance') await danceAlong();
      else if (pick === 'freeze') await freezeDance();
      else if (pick === 'clap') await clapAlong();
      else if (pick === 'sing') await singAlong();
      else if (pick.startsWith('sing:')) await singAlong(pick.slice(5));
      else if (pick === 'calm') await stretchCalm();
      else await instruments();
      clear();
      if (pick !== 'instruments' && ++rounds % 2 === 0) await g.offerBreak('twinkle', 'Phew, what a party! Do you want to keep playing, or are you all done?');
    }
  },
};

function songArt(s) {
  return `<g stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M-20 30 a16 12 -20 1 1 0 .1Z M20 20 a16 12 -20 1 1 0 .1Z" fill="${s.groove === 'gentle' ? '#8cc8ff' : s.groove === 'march' ? '#ffa94d' : '#ff8fc0'}"/><path d="M-6 28 V-36 L34 -46 V18" fill="none"/></g>`;
}
function drumArt(s) { return `<g transform="scale(${s})">${drumPiece('kick')}</g>`; }
function drumPiece(k) {
  const O = `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`;
  if (k === 'kick') return `<g ${O}><rect x="-80" y="-60" width="160" height="110" rx="12" fill="#ff5a6e"/><ellipse cy="-60" rx="80" ry="24" fill="#fff6ea"/><path d="M-80 -30 L-40 40 L0 -30 L40 40 L80 -30" fill="none" stroke="#ffd65a" stroke-width="7"/></g>`;
  if (k === 'snare') return `<g ${O}><rect x="-62" y="-36" width="124" height="70" rx="10" fill="#5ab0ff"/><ellipse cy="-36" rx="62" ry="20" fill="#fff6ea"/><path d="M-90 -110 L-30 -50 M90 -110 L30 -50" stroke="#c98d5e" stroke-width="9" stroke-linecap="round"/></g>`;
  if (k === 'hat') return `<g ${O}><path d="M0 -20 V80" stroke-width="7"/><ellipse cy="-24" rx="80" ry="16" fill="#ffd65a"/><circle cy="-34" r="7" fill="#e8b923"/></g>`;
  if (k === 'shaker') return `<g ${O}><ellipse rx="44" ry="56" fill="#9b6fe0"/><rect x="-10" y="50" width="20" height="54" rx="8" fill="#c98d5e"/>${[[-14, -18], [12, -8], [-6, 16], [16, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke-width="2"/>`).join('')}</g>`;
  return `<g ${O}><path d="M0 -60 L56 46 H-56Z" fill="none" stroke="#9aa5b8" stroke-width="9"/><path d="M40 -30 L76 80" stroke="#c98d5e" stroke-width="7" stroke-linecap="round"/><rect x="-70" y="-70" width="140" height="160" fill="#fff" opacity="0" stroke="none"/></g>`;
}
