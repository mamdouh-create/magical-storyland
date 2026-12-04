// The Magical Clock (story link: The Talking Clock).
// Bella's castle clock has stopped. The child sets the time by dragging the hands around the
// face (or tapping a number to move the hand there), then rings the bell to check. A correct
// time chimes the hour and shows what Bella does then (her day routine). Later levels: half
// past (long hand first, then the short hand), reading a clock, and Bella's whole day.
import { INK } from '../../art/characters.js';
import { art } from '../kit.js';
import { clockFace, txt, O, nw, ask } from '../art/math.js';

const CX = 620, CY = 380, R = 220;
const DO = {
  wake: ['sun', 'I wake up'], breakfast: ['cup', 'I eat breakfast'], school: ['book', 'I go to school'],
  lunch: ['apple', 'I eat lunch'], park: ['ball', 'I play in the park'], bath: ['soap', 'I have a bubble bath'],
  story: ['book', 'I read a story'], bed: ['bed', 'I go to bed'],
};
const SETS = {
  hour: [[7, 'wake'], [12, 'lunch'], [3, 'park'], [8, 'bed'], [9, 'school'], [6, 'bath']],
  half: [[7, 'breakfast'], [12, 'lunch'], [4, 'park'], [6, 'bath'], [7, 'story']],
  day: [[7, 0, 'wake'], [7, 30, 'breakfast'], [12, 0, 'lunch'], [4, 30, 'park'], [8, 0, 'bed']],
};
const say = (h, m) => (m ? `half past ${nw(h)}` : `${nw(h)} o'clock`);
const dig = (h, m) => `${h}:${m ? '30' : '00'}`;

export default {
  levels: [
    { name: "O'clock", kind: 'set', half: false, rounds: 4, story: 'talking-clock' },
    { name: 'Half past', kind: 'set', half: true, rounds: 4 },
    { name: 'Read the clock', kind: 'read', rounds: 4 },
    { name: "Bella's day", kind: 'day', half: true, rounds: 5 },
  ],
  levelArt: (lv, i) => `<g transform="translate(0 8) scale(.36)">${clockFace([3, 4, 2, 7][i] ?? 3, i === 1 ? 30 : 0, 150, false)}</g>`,

  async play(g, lv) {
    const bella = g.addActor('bella', { x: 310, y: 870, s: 0.42 });
    const face = g.sprite(clockFace(12, 0, R, false), { x: CX, y: CY, layer: 'back', pop: true });
    const handH = face.art.querySelector('.hand-h'), handM = face.art.querySelector('.hand-m');
    let hv = 12, mv = 0; // hour value (can be x.5), minutes
    const draw = () => { handH.setAttribute('transform', `rotate(${((hv % 12) * 30).toFixed(1)})`); handM.setAttribute('transform', `rotate(${(mv * 6).toFixed(1)})`); };
    const moveTo = (h, m) => { const h0 = hv, m0 = mv; let dh = ((h - h0) % 12 + 12) % 12; if (dh > 6) dh -= 12; let dm = ((m - m0) % 60 + 60) % 60; if (dm > 30) dm -= 60;
      return g.tween(0.45, (t) => { hv = h0 + dh * t; mv = m0 + dm * t; draw(); }).then(() => { hv = ((h % 12) + 12) % 12 || 12; mv = ((m % 60) + 60) % 60; draw(); }); };
    const sameH = (a, b) => Math.abs((((a - b) % 12) + 12) % 12) < 0.01 || Math.abs((((a - b) % 12) + 12) % 12 - 12) < 0.01;
    draw();

    // number tap targets around the face
    const nums = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, a = (n * 30 - 90) * Math.PI / 180;
      const sp = g.sprite('<circle r="50" fill="#fff" fill-opacity="0"/>', { x: CX + Math.cos(a) * R * 0.78, y: CY + Math.sin(a) * R * 0.78, r: 50, layer: 'mid' });
      sp.n = n; return sp;
    });
    // grab handles at the hand tips
    const knob = (c) => `<circle r="50" fill="#fff" fill-opacity="0"/><circle r="17" fill="${c}" ${O}/>`;
    const hH = g.sprite(knob('#c9a7f5'), { x: CX, y: CY, r: 50, layer: 'ui' }), hM = g.sprite(knob('#ff6fa5'), { x: CX, y: CY, r: 50, layer: 'ui' });
    const tip = (deg, len) => ({ x: CX + Math.sin(deg * Math.PI / 180) * len, y: CY - Math.cos(deg * Math.PI / 180) * len });
    const placeHandles = () => { hH.set(tip((hv % 12) * 30, R * 0.42)); hM.set(tip(mv * 6, R * 0.86)); };
    let mode = null; // 'h' | 'm' | null
    const show = () => { hH.g.style.display = mode === 'h' ? '' : 'none'; hM.g.style.display = mode === 'm' ? '' : 'none'; hH.anim(mode === 'h' ? 'pulse' : ''); hM.anim(mode === 'm' ? 'pulse' : ''); };
    const angleOf = (sp) => ((Math.atan2(sp.x - CX, -(sp.y - CY)) * 180 / Math.PI) + 360) % 360;
    let lastSnap = '';
    const onMove = (sp) => {
      const a = angleOf(sp);
      if (sp === hM) mv = (Math.round(a / 30) * 5) % 60;
      else { const step = lv.half ? 15 : 30; hv = ((Math.round(a / step) * step) % 360) / 30 || 12; }
      draw(); const k = `${hv}:${mv}`; if (k !== lastSnap) { lastSnap = k; g.sfx('click'); }
    };
    const onDrop = () => { placeHandles(); g.sfx('tap'); };
    g.draggable(hH, { onMove, onDrop, onTap: onDrop }); g.draggable(hM, { onMove, onDrop, onTap: onDrop });
    nums.forEach((sp) => {
      const h = (e) => {
        if (!mode || g.clock.cancelled) return; e.preventDefault(); e.stopPropagation();
        g.sfx('click');
        const p = mode === 'h' ? moveTo(sp.n + (lv.half && mv === 30 ? 0.5 : 0), mv) : moveTo(hv, (sp.n % 12) * 5);
        p.then(placeHandles).catch(() => {});
      };
      sp.g.addEventListener('pointerdown', h); g.cleanups.push(() => sp.g.removeEventListener('pointerdown', h));
    });
    const bell = g.sprite(bellArt(), { x: 870, y: 740, r: 75, layer: 'front' });
    const card = g.sprite('', { x: 560, y: 760, layer: 'front' });
    const ring = async (times) => {
      for (let i = 0; i < times; i++) { g.sfx('ding'); bell.rot = i % 2 ? 12 : -12; bell.place(); await g.wait(0.22); }
      bell.rot = 0; bell.place();
    };
    const routine = async (h, m, what) => {
      const [icon, text] = DO[what];
      card.draw(`<g ${O}><rect x="-125" y="-80" width="250" height="160" rx="24" fill="#fff6e0"/></g><g transform="translate(-60 0) scale(1.1)">${art(icon, {})}</g><g transform="translate(58 0)">${txt(dig(h, m), 50)}</g>`);
      card.g.classList.remove('pop-in'); void card.g.getBBox(); card.g.classList.add('pop-in');
      bella.pose('dance');
      await g.say('bella', `At ${say(h, m)}, ${text}!`, { expr: 'excited' });
      bella.pose('idle');
    };

    // set one hand, then ring the bell to check it
    const arm = (hand) => { mode = hand; placeHandles(); show(); bell.anim('pulse'); };
    const setHand = async (hand, ok, tr, hint, guide, target) => {
      arm(hand);
      for (;;) {
        await g.tap([bell], { hint: false });
        if (ok()) break;
        tr.miss(); g.nope(bell);
        if (tr.misses === 1) await g.say('bella', hint, { expr: 'thinking' });
        else { tr.assist(); const t = nums.find((n) => n.n === target); t.g.classList.add('glow'); await g.say('bella', guide); setTimeout(() => t.g.classList.remove('glow'), 2500); }
      }
      mode = null; show(); bell.anim('');
    };

    g.rounds(lv.rounds);
    if (lv.kind === 'read') {
      await g.instruct('bella', 'Can you read my clock? Look at the short hand first.', { ar: 'هل تستطيعين قراءة الساعة؟ انظري إلى العقرب القصير أولاً' });
      const times = g.shuffle([2, 5, 9, 10, 11]).slice(0, 4).map((h, i) => [h, i < 2 ? 0 : 30]);
      for (const [h, m] of times) {
        card.draw(''); mode = null; show();
        await moveTo(h + m / 60, m); g.sfx('magic');
        await g.instruct('bella', m ? 'The short hand has just gone past a number. Which number? Tap it!' : 'Which number is the short hand pointing at? Tap it!', { ar: 'إلى أي رقم يشير العقرب القصير؟' });
        const pn = await ask(g, nums, (s) => s.n === h, { skill: 'math.1.time', who: 'bella', hint: 'The short hand is the short, purple one. Follow it to the number.', guide: 'Here! The short hand points here.' });
        g.fx('sparkle', pn.x, pn.y, 8);
        await g.say('bella', m ? `Yes, ${nw(h)}. And the long hand points down to six. That means half past!` : `Yes, ${nw(h)}! And the long hand points up to twelve. That means o'clock!`);
        const opts = g.shuffle([[h, m], [h, m ? 0 : 30], [h === 12 ? 1 : h + 1 > 12 ? 1 : h === 6 ? 9 : 6, m]]);
        const cards = opts.map(([a, b], i) => { const c = g.sprite(`<g ${O}><rect x="-80" y="-58" width="160" height="116" rx="20" fill="#fff"/></g>${txt(dig(a, b), 54)}`, { x: 440 + i * 190, y: 780, r: 80, pop: true, layer: 'front' }); c.h = a; c.m = b; return c; });
        await g.instruct('bella', 'Which card shows the same time?', { ar: 'أي بطاقة تُظهر الوقت نفسه؟' });
        const pc = await ask(g, cards, (c) => c.h === h && c.m === m, { skill: 'math.1.time', who: 'bella', hint: m ? 'Half past means thirty minutes. Look for the 30.' : "O'clock means zero minutes. Look for the two zeros.", guide: 'This card! It glows.' });
        await ring(m ? 1 : h);
        bella.pose('cheer'); await g.say('bella', `It is ${say(h, m)}!`, { expr: 'excited' }); bella.pose('idle');
        cards.forEach((c) => c.remove());
        g.roundDone();
      }
    } else {
      const list = lv.kind === 'day' ? SETS.day : g.shuffle(lv.half ? SETS.half : SETS.hour).slice(0, lv.rounds).map(([h, w]) => [h, lv.half ? 30 : 0, w]);
      await g.instruct('bella', lv.kind === 'day' ? 'Help me plan my day! Set the clock for each thing I do, then ring the bell.'
        : lv.half ? 'Half past means the long hand points down to six. Move the hands, then ring the bell!'
          : 'My clock has stopped! Move the short hand to set the time. Drag the hand, or tap a number. Then ring the bell!',
      { ar: 'حرّكي عقارب الساعة ثم اضغطي على الجرس' });
      let first = true;
      for (const [h, m, what] of list) {
        card.draw('');
        if (first) { const start = (h + 4) % 12 || 12; await moveTo(start, 0); first = false; }
        else if (lv.kind !== 'day') await moveTo(mv === 0 && !lv.half ? hv : (h + 5) % 12 || 12, 0);
        const tr = g.attempt('math.1.time');
        await g.instruct('bella', `${DO[what][1]} at ${say(h, m)}. Can you set the clock to ${say(h, m)}?`,
          { ar: `اضبطي الساعة على ${m ? 'الساعة ' + h + ' والنصف' : 'الساعة ' + h}` });
        if (mv !== m) {
          arm('m');
          await g.instruct('bella', m ? 'First the long hand. Half past: the long hand points down to six.' : "First the long hand. O'clock: the long hand points up to twelve.", { ar: m ? 'العقرب الطويل إلى الرقم ٦' : 'العقرب الطويل إلى الرقم ١٢' });
          await setHand('m', () => mv === m, tr, m ? 'The long hand should point straight down, to the six.' : 'The long hand should point straight up, to the twelve.', m ? 'Put the long hand on the glowing six.' : 'Put the long hand on the glowing twelve.', m ? 6 : 12);
          g.sfx('correct');
        }
        arm('h');
        await g.instruct('bella', m ? `Now the short hand. At half past ${nw(h)}, it sits halfway between ${nw(h)} and ${nw(h % 12 + 1)}.` : `Now the short hand. Point it at the ${nw(h)}.`, { ar: 'الآن العقرب القصير' });
        await setHand('h', () => mv === m && sameH(hv, h + m / 60), tr, m ? `The short hand goes just past the ${nw(h)}, before the ${nw(h % 12 + 1)}.` : `Find the number ${nw(h)} and point the short hand at it.`, `Tap the glowing ${nw(h)}.`, h);
        tr.done(`set ${dig(h, m)}`);
        g.fx('stars', CX, CY, 16);
        await ring(m ? 1 : h);
        await routine(h, m, what);
        g.roundDone();
      }
    }
    mode = null; show();
    await g.celebrate('bella', 'Tick tock! My magical clock works again. Thank you, {name}!');
  },
};

function bellArt() {
  return `<g ${O}><circle r="70" fill="#fff" fill-opacity="0" stroke="none"/><path d="M0 -62 V-50" stroke-width="6"/><path d="M-46 30 Q-46 -50 0 -52 Q46 -50 46 30 L58 44 H-58Z" fill="#ffd65a"/>
    <circle cy="54" r="12" fill="#ffb27a"/><path d="M-22 -24 Q-26 0 -26 20" stroke="#fff" stroke-width="7" fill="none" opacity=".7"/></g>`;
}
