// Twinkle Rhythm Echo (music & listening). Twinkle plays a little beat; the child echoes it.
// Counting levels only check HOW MANY beats (never timing, never speed). Later levels add loud and
// soft drums, clapping the syllables of words (and the child's own name, not recorded), and
// drum-and-clap call and response.
import { INK } from '../../art/characters.js';
import { audio } from '../../audio.js';
import { NUMBER_WORDS } from '../kit.js';

const WORDS = [['cat', ['cat']], ['apple', ['ap', 'ple']], ['rainbow', ['rain', 'bow']], ['butterfly', ['but', 'ter', 'fly']], ['banana', ['ba', 'na', 'na']], ['sun', ['sun']], ['unicorn', ['u', 'ni', 'corn']], ['teddy', ['ted', 'dy']]];
const O = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const DRUM = `<g ${O}><rect x="-80" y="-56" width="160" height="104" rx="14" fill="#ff5a6e"/><ellipse cy="-56" rx="80" ry="24" fill="#fff6ea"/><path d="M-80 -26 L-40 40 L0 -26 L40 40 L80 -26" fill="none" stroke="#ffd65a" stroke-width="7"/><rect x="-95" y="-110" width="190" height="210" fill="#fff" opacity="0" stroke="none"/></g>`;
const SMALL = `<g ${O}><rect x="-56" y="-36" width="112" height="70" rx="10" fill="#5ab0ff"/><ellipse cy="-36" rx="56" ry="18" fill="#fff6ea"/><rect x="-70" y="-80" width="140" height="150" fill="#fff" opacity="0" stroke="none"/></g>`;
const HANDS = `<g ${O}><circle r="72" fill="#fff6c2"/><g transform="rotate(-14) translate(-18 0)"><path d="M-18 40 V-20 Q-18 -34 -8 -34 V-44 Q2 -50 6 -40 V40Z" fill="#ffd1b0"/></g><g transform="rotate(14) translate(18 0) scale(-1 1)"><path d="M-18 40 V-20 Q-18 -34 -8 -34 V-44 Q2 -50 6 -40 V40Z" fill="#ffd1b0"/></g><path d="M-46 -48 l-10 -10 M46 -48 l10 -10 M0 -60 v-12" stroke-width="4"/></g>`;
const BUBBLE = { L: (f) => `<circle r="40" fill="${f ? '#ff5a6e' : '#fff'}" ${O}/>`, S: (f) => `<circle r="24" fill="${f ? '#5ab0ff' : '#fff'}" ${O}/>`, D: (f) => `<circle r="32" fill="${f ? '#ff5a6e' : '#fff'}" ${O}/>`, C: (f) => `<g transform="scale(.45)">${f ? HANDS : `<circle r="72" fill="#fff6c2" ${O} stroke-dasharray="14 10"/>`}</g>` };

export default {
  levels: [
    { name: 'Two and three beats', type: 'count', rounds: [2, 3, 2, 3] },
    { name: 'Four beats', type: 'count', rounds: [3, 4, 4, 2, 4] },
    { name: 'Loud and soft', type: 'seq', kinds: 'LS', rounds: [['L', 'S'], ['L', 'L', 'S'], ['S', 'L'], ['L', 'S', 'S'], ['S', 'S', 'L']] },
    { name: 'Clap the syllables', type: 'syll', rounds: 5 },
    { name: 'Drum and clap', type: 'seq', kinds: 'DC', rounds: [['D', 'D', 'C'], ['C', 'D', 'C'], ['D', 'C', 'C', 'D'], ['C', 'C', 'D', 'D']] },
  ],
  levelArt: (lv, i) => `<g transform="translate(0 20) scale(.55)">${i === 2 ? `<g transform="translate(-40 0)">${DRUM}</g><g transform="translate(70 20)">${SMALL}</g>` : i === 3 ? HANDS : i === 4 ? `<g transform="translate(-40 0)">${DRUM}</g><g transform="translate(70 10) scale(.8)">${HANDS}</g>` : DRUM}</g>${i < 2 ? `<text y="-50" text-anchor="middle" font-family="var(--font), sans-serif" font-weight="800" font-size="44" fill="${INK}">${i ? 4 : '2 3'}</text>` : ''}`,

  async play(g, lv) {
    const tw = g.addActor('twinkle', { x: 340, y: 420, s: 0.6 });
    const big = g.sprite(DRUM, { x: lv.type === 'seq' ? 520 : 600, y: 680, s: 1.4, layer: 'mid' }); big.s0 = 1.4; big.kind = lv.kinds === 'DC' ? 'D' : 'L';
    const small = lv.kinds === 'LS' ? g.sprite(SMALL, { x: 800, y: 720, s: 1.1, layer: 'mid' }) : null; if (small) { small.s0 = 1.1; small.kind = 'S'; }
    const hands = lv.type === 'syll' || lv.kinds === 'DC' ? g.sprite(HANDS, { x: lv.type === 'syll' ? 600 : 800, y: lv.type === 'syll' ? 660 : 700, s: 1.15, layer: 'mid' }) : null; if (hands) { hands.s0 = 1.15; hands.kind = 'C'; }
    if (lv.type === 'syll') big.g.style.display = 'none';
    const targets = [big, small, hands].filter((t) => t && t.g.style.display !== 'none');
    const sound = (k) => { if (k === 'L') audio.drumHit('kick', 0.9); else if (k === 'S') audio.drumHit('hat', 0.25); else if (k === 'D') audio.drumHit('kick', 0.7); else audio.sfx('clap'); };
    const bump = (sp) => { sp.set({ s: sp.s0 * (sp.kind === 'S' ? 0.9 : 0.93) }); setTimeout(() => !sp.dead && sp.set({ s: sp.s0 }), 130); };
    const tOf = (k) => targets.find((t) => t.kind === k) || (k === 'C' ? hands : big);

    // beat bubbles row
    let bubbles = [];
    const showBubbles = (seq) => { bubbles.forEach((b) => b.remove('none')); const n = seq.length; bubbles = seq.map((k, i) => { const b = g.sprite(BUBBLE[k](false), { x: 600 + (i - (n - 1) / 2) * 105, y: 190, s: 0, layer: 'ui' }); b.k = k; return b; }); };
    const fillBubble = (i, k) => { const b = bubbles[i]; if (!b) return; b.draw(BUBBLE[k || b.k](true)); b.to({ s: 1 }, 0.2).catch(() => {}); };

    // input: every tap plays its sound; the round decides what to do with it
    let listening = null, extra0 = 0;
    targets.forEach((t) => t.g.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (g.clock.cancelled) return; sound(t.kind); bump(t); g.fx('sparkle', t.x, t.y - 80, 4); if (listening) listening(t.kind); }));
    targets.forEach((t) => t.g.classList.add('tappable'));

    async function demo(seq, slow = false) {
      showBubbles(seq);
      tw.pose('clap');
      for (let i = 0; i < seq.length; i++) {
        const t = tOf(seq[i]); t.glow(true); sound(seq[i]); bump(t); fillBubble(i);
        await g.wait(slow ? 0.9 : 0.6); t.glow(false);
      }
      tw.pose('float');
      await g.wait(0.3);
      bubbles.forEach((b, i) => { b.draw(BUBBLE[b.k](false)); });
    }
    // waits for the child's echo. count levels: resolve when n taps are in (any kind of tap counts).
    // seq levels: resolve with the taps once the length is reached. A long pause gives a gentle nudge.
    function echo(n, guide) {
      return g.hold((resolve) => {
        const taps = []; let nudge = setTimeout(nudger, 9000);
        function nudger() { if (!taps.length || taps.length < n) { g.say('twinkle', taps.length ? 'Keep going! Tap again.' : 'Your turn! Tap the drum.').catch(() => {}); nudge = setTimeout(nudger, 12000); } }
        if (guide) { const t = tOf(guide[0]); t.glow(true); }
        listening = (k) => {
          taps.push(k); fillBubble(taps.length - 1, lv.type === 'seq' ? k : null);
          if (lv.type === 'count' || lv.type === 'syll') { g.word(NUMBER_WORDS[taps.length], 'twinkle').catch(() => {}); }
          if (guide) { targets.forEach((t) => t.glow(false)); if (taps.length < n) tOf(guide[taps.length]).glow(true); }
          clearTimeout(nudge); nudge = setTimeout(nudger, 9000);
          if (taps.length >= n) { extra0 = 0; listening = () => { extra0++; }; clearTimeout(nudge); setTimeout(() => resolve(taps), 350); }
        };
        g.cleanups.push(() => clearTimeout(nudge));
      });
    }
    const sayKinds = (seq) => seq.map((k) => ({ L: 'loud', S: 'soft', D: 'drum', C: 'clap' }[k])).join(', ');

    // ----- intro -----
    const intro = lv.type === 'count' ? 'Listen to my drum, then play it back! Tap the drum the same number of times.'
      : lv.kinds === 'LS' ? 'The big red drum is LOUD. The little blue drum is soft. Listen, then play it back the same way!'
        : lv.type === 'syll' ? 'Words have beats! Let us clap each part of a word. Tap the hands for every beat.'
          : 'Drum and clap! Listen to my drum and my claps, then copy me.';
    await g.instruct('twinkle', intro, { ar: lv.type === 'syll' ? 'صفّقي لكل مقطع في الكلمة' : 'استمعي للإيقاع ثم كرّريه على الطبلة' });

    if (lv.type === 'syll') {
      const words = g.shuffle(WORDS).slice(0, 4);
      const nm = (g.name || '').trim();
      const nameParts = nm && /^[a-z]+$/i.test(nm) ? splitName(nm) : null;
      g.rounds(words.length + (nameParts ? 1 : 0));
      const rounds = words.map(([w, parts]) => ({ w, parts, rec: true }));
      if (nameParts) rounds.push({ w: nm, parts: nameParts, rec: false });
      for (const r of rounds) {
        const tr = r.rec ? g.attempt('ela.syllables') : null; let guide = null;
        for (;;) {
          const pic = WORDS.some(([w]) => w === r.w) ? g.prop(propFor(r.w), {}, { x: 840, y: 360, s: 0.9, pop: true, layer: 'ui' }) : null;
          const label = g.sprite(`<text text-anchor="middle" font-family="var(--font), sans-serif" font-weight="800" font-size="64" fill="#fff6a8" stroke="${INK}" stroke-width="8" paint-order="stroke">${r.parts.join(' · ')}</text>`, { x: 600, y: 330, layer: 'ui' });
          await g.say('twinkle', r.rec ? `${r.w}!` : `Your name! ${r.w}!`);
          showBubbles(r.parts.map(() => 'C')); tw.pose('clap');
          for (let i = 0; i < r.parts.length; i++) { sound('C'); bump(hands); fillBubble(i); g.word(r.parts[i], 'twinkle').catch(() => {}); await g.wait(0.85); }
          tw.pose('float'); bubbles.forEach((b) => b.draw(BUBBLE.C(false)));
          g.say('twinkle', 'Now you! Clap the beats.').catch(() => {});
          const taps = await echo(r.parts.length, guide);
          label.remove('none'); pic?.remove('none');
          // one extra quick tap window: if more taps follow, they are counted for a gentle retry
          const extra = await moreTaps(1.4);
          if (!extra) { audio.sfx('correct'); g.fx('stars', 600, 200, 10); tw.act('cheer', 0.8).catch(() => {}); await g.say('twinkle', `${r.w} has ${NUMBER_WORDS[r.parts.length]} beat${r.parts.length > 1 ? 's' : ''}! ${g.pick(['Yes!', 'Great clapping!', 'You got it!'])}`); tr?.done(`${r.w}: ${r.parts.length}`); g.roundDone(); break; }
          tr?.miss(); g.nope();
          if (tr && tr.misses >= 2) { tr.assist(); guide = r.parts.map(() => 'C'); }
          await g.say('twinkle', `That was ${NUMBER_WORDS[Math.min(20, taps.length + extra)]} claps. Listen again: ${r.parts.join(', ')}.`);
        }
      }
    } else {
      const seqs = lv.type === 'count' ? lv.rounds.map((n) => Array(n).fill('L')) : lv.rounds;
      g.rounds(seqs.length);
      for (const seq of seqs) {
        const tr = g.attempt('life.music'); let guide = null;
        for (;;) {
          await g.say('twinkle', g.pick(['Listen!', 'Listen carefully!', 'Here it comes!']));
          await demo(seq, !!guide);
          g.say('twinkle', guide ? 'Follow the glowing drum!' : 'Your turn!').catch(() => {});
          const taps = await echo(seq.length, guide);
          let ok;
          if (lv.type === 'count') { const extra = await moreTaps(1.4); ok = !extra; if (!ok) taps.length += extra; }
          else ok = taps.every((k, i) => k === seq[i]);
          targets.forEach((t) => t.glow(false));
          if (ok) {
            audio.sfx('correct'); g.fx('stars', 600, 200, 10); tw.act('cheer', 0.8).catch(() => {});
            await g.say('twinkle', lv.type === 'count' ? `${NUMBER_WORDS[seq.length]} beats! ${g.pick(['You echoed me!', 'Perfect echo!', 'Great listening!'])}` : `${sayKinds(seq)}. ${g.pick(['You copied it!', 'Great listening!', 'Yes!'])}`);
            tr.done(lv.type === 'count' ? `${seq.length} beats` : seq.join('')); g.roundDone(); break;
          }
          tr.miss(); g.nope();
          if (tr.misses >= 2) { tr.assist(); guide = seq; }
          await g.say('twinkle', lv.type === 'count' ? `I played ${NUMBER_WORDS[seq.length]}. Let us count them together!` : `Listen again: ${sayKinds(seq)}.`, { expr: 'thinking' });
        }
      }
    }
    bubbles.forEach((b) => b.remove('none'));
    tw.pose('dance');
    await g.celebrate('twinkle', 'What a musician! You listened and echoed every beat, {name}!');

    // after the echo is complete, give a short window: count any additional taps (no timing judged)
    function moreTaps(sec) {
      return new Promise((resolve) => {
        let n = extra0; listening = () => { n++; };
        g.wait(sec).then(() => { listening = null; resolve(n); }, () => { listening = null; resolve(0); });
      });
    }
  },
};

function propFor(w) { return { cat: 'puppy', apple: 'apple', rainbow: 'cloud', butterfly: 'butterfly', banana: 'carrot', sun: 'sun', unicorn: 'star', teddy: 'toy' }[w] || 'star'; }
// rough syllable split for a name: break before a consonant that follows a vowel group
function splitName(n) {
  const s = n.toLowerCase(), parts = []; let cur = '';
  for (let i = 0; i < s.length; i++) {
    cur += s[i];
    const v = /[aeiouy]/.test(s[i]), nextC = s[i + 1] && !/[aeiouy]/.test(s[i + 1]), afterV = s[i + 2] && /[aeiouy]/.test(s[i + 2]);
    if (v && nextC && afterV) { parts.push(cur); cur = ''; }
  }
  if (cur) { if (parts.length && !/[aeiouy]/.test(cur)) parts[parts.length - 1] += cur; else parts.push(cur); }
  return parts.map((p, i) => (i ? p : p[0].toUpperCase() + p.slice(1))).slice(0, 5);
}
