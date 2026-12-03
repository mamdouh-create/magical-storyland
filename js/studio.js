// Parent-only Story Studio. Two generators:
//  1) Built-in story builder: free, offline, template-based.
//  2) Claude (optional): uses the parent's own Anthropic API key, stored only on this device.
// Every generated story is validated and stays hidden from the child until a parent approves it.
import { store } from './util.js';
import { CHARACTERS } from './art/characters.js';
import { ENV_NAMES } from './art/backgrounds.js';
import { PROP_NAMES } from './art/props.js';
import { SKILL_MAP } from './data/curriculum.js';
import { SONGS } from './content/songs.js';

export const STUDIO_TOPICS = [
  { id: 'count', label: 'Counting objects', skill: 'math.cc.count-10' },
  { id: 'add', label: 'Adding within 5 / 10', skill: 'math.oa.add-5' },
  { id: 'sub', label: 'Taking away within 5', skill: 'math.oa.sub-5' },
  { id: 'shapes', label: 'Shapes', skill: 'math.g.shapes2d' },
  { id: 'letters', label: 'Letter sounds', skill: 'ela.sounds.initial' },
  { id: 'rhyme', label: 'Rhyming words', skill: 'ela.rhyme' },
  { id: 'colors', label: 'Colors', skill: 'ela.vocab.k' },
  { id: 'needs', label: 'What living things need', skill: 'sci.k.needs' },
  { id: 'kindness', label: 'Kindness and sharing', skill: 'life.kindness' },
];
const THEMES = { castle: 'Castle', garden: 'Garden', ocean: 'Under the sea', forest: 'Forest', sky: 'Cloud kingdom', space: 'Space', meadow: 'Farm and pond', bakery: 'Bakery', snow: 'Snowy hills', beach: 'Beach' };
export { THEMES };
const SERIES_FOR = { count: 'princess', add: 'princess', sub: 'princess', shapes: 'rainbow', letters: 'lulu', rhyme: 'lulu', colors: 'rainbow', needs: 'science', kindness: 'world' };
const OBJ = { castle: 'gem', garden: 'flower', ocean: 'fish', forest: 'leaf', sky: 'star', space: 'star', meadow: 'duck', bakery: 'cupcake', snow: 'snowflake', beach: 'shell' };

export const studio = {
  list() { return store.get('studio', []); },
  save(list) { store.set('studio', list); },
  add(ep) { const l = this.list(); l.push(ep); this.save(l); },
  update(id, patch) { this.save(this.list().map((e) => (e.id === id ? { ...e, ...patch } : e))); },
  remove(id) { this.save(this.list().filter((e) => e.id !== id)); },
};

// ---------- built-in template builder ----------
export function buildTemplate({ topic, hero, theme, grade = 'K', length = 'short' }) {
  const t = STUDIO_TOPICS.find((x) => x.id === topic) || STUDIO_TOPICS[0];
  const H = hero, friend = hero === 'bunny' ? 'lulu' : 'bunny';
  const obj = OBJ[theme] || 'star';
  const objName = { gem: 'gems', flower: 'flowers', fish: 'fish', leaf: 'leaves', star: 'stars', duck: 'ducks', cupcake: 'cupcakes', snowflake: 'snowflakes', shell: 'shells' }[obj];
  const n = grade === '1' ? 8 : 5;
  const id = 'studio-' + Date.now().toString(36);
  const intro = [
    ['n', `One sunny day, ${CHARACTERS[H].full} was in the ${THEMES[theme].toLowerCase()}.`],
    ['enter', H, 'left', 430],
    ['s', H, 'Hello, {name}! I need a helper today. Will you help me?', 'happy', 'wave'],
    ['enter', friend, 'right', 780],
    ['s', friend, `Hi! I want to help too!`, 'excited', 'jump'],
  ];
  let middle = [];
  const num = (k) => ({ kind: 'number', opts: { text: k }, label: String(k) });
  switch (topic) {
    case 'count':
      middle = [['s', H, `Look at all these ${objName}! Let us count them.`],
        ['count', { who: H, kind: obj, n, prompt: `Tap each one, and count with me!`, skill: t.skill, done: `We counted ${n} ${objName}!` }],
        (() => { const o = [num(n - 1), num(n), num(n + 2)].sort(() => Math.random() - 0.5); return ['choose', { who: friend, prompt: `So how many ${objName} did we count?`, options: o, answer: o.findIndex((x) => x.opts.text === n), skill: 'math.cc.numerals', hint: 'Remember the last number we said.' }]; })()];
      break;
    case 'add': {
      const a = grade === '1' ? 4 : 2, b = grade === '1' ? 3 : 1;
      middle = [['s', H, `I have ${a} ${objName}.`], ['count', { who: H, kind: obj, n: a, prompt: `Count my ${objName}!`, skill: 'math.cc.count-10', keep: true }],
        ['s', friend, `And I bring ${b} more!`, 'excited'], ['prop', 'plus', obj, { x: 600, y: 600, s: 0.8, enter: 'magic' }],
        ['choose', { who: H, prompt: `${a} and ${b} more. How many altogether?`, options: [num(a + b - 1), num(a + b), num(a + b + 1)], answer: 1, skill: grade === '1' ? 'math.1.fluency-10' : t.skill, hint: 'Count them all, one by one.' }]];
      break; }
    case 'sub':
      middle = [['s', H, `I baked 5 ${objName === 'cupcakes' ? 'cupcakes' : 'treats'}. Yum!`], ['count', { who: H, kind: 'cupcake', n: 5, prompt: 'Count them with me!', skill: 'math.cc.count-10', keep: true }],
        ['s', friend, 'May I eat 2? Munch, munch!', 'excited'], ['remove', 'cnt0'], ['remove', 'cnt1'], ['sfx', 'pop'],
        ['choose', { who: H, prompt: '5 take away 2. How many are left?', options: [num(2), num(3), num(4)], answer: 1, skill: t.skill, hint: 'Count the ones still on the table.' }]];
      break;
    case 'shapes':
      middle = [['s', H, 'The magic door only opens for a circle.'],
        ['choose', { who: H, prompt: 'Which one is a circle?', options: [{ kind: 'shape', opts: { kind: 'square', color: 'blue' } }, { kind: 'shape', opts: { kind: 'circle', color: 'pink' } }, { kind: 'shape', opts: { kind: 'triangle', color: 'yellow' } }], answer: 1, skill: t.skill, hint: 'A circle is round, with no corners.' }],
        ['choose', { who: friend, prompt: 'Now find the triangle!', options: [{ kind: 'shape', opts: { kind: 'triangle', color: 'green' } }, { kind: 'shape', opts: { kind: 'rectangle', color: 'purple' } }], answer: 0, skill: t.skill, hint: 'A triangle has three sides.' }]];
      break;
    case 'letters':
      middle = [['s', H, 'B says b, b, b. Like ball and bubble!'],
        ['choose', { who: H, prompt: 'Which one starts with the b sound?', options: [{ kind: 'ball', opts: { color: 'red' }, label: 'ball' }, { kind: 'sun', label: 'sun' }, { kind: 'fish', label: 'fish' }], answer: 0, skill: t.skill, hint: 'Say them slowly. Ball. Sun. Fish.' }],
        ['choose', { who: friend, prompt: 'Which letter makes the s sound, like sun?', options: [{ kind: 'letter', opts: { text: 'M' } }, { kind: 'letter', opts: { text: 'S' } }, { kind: 'letter', opts: { text: 'T' } }], answer: 1, skill: 'ela.letters.upper' }]];
      break;
    case 'rhyme':
      middle = [['s', H, 'Cat and hat rhyme! They sound the same at the end.'],
        ['choose', { who: H, prompt: 'What rhymes with star? Car or cup?', options: [{ kind: 'wagon', label: 'car' }, { kind: 'cup', label: 'cup' }], answer: 0, skill: t.skill, hint: 'Star, car. Star, cup. Which sounds the same?' }]];
      break;
    case 'colors':
      middle = [['s', H, 'I am painting a rainbow. I need the color red.'],
        ['choose', { who: H, prompt: 'Which one is red?', options: [{ kind: 'heart', opts: { color: 'blue' } }, { kind: 'heart', opts: { color: 'red' } }, { kind: 'heart', opts: { color: 'yellow' } }], answer: 1, skill: t.skill }],
        ['choose', { who: friend, prompt: 'Now find something green.', options: [{ kind: 'leaf' }, { kind: 'apple' }], answer: 0, skill: t.skill }]];
      break;
    case 'needs':
      middle = [['s', H, 'My little plant looks thirsty. Plants need water and sunlight to grow.'], ['prop', 'pl', 'plant', { x: 600, y: 520, opts: { stage: 1 }, enter: 'grow' }],
        ['choose', { who: H, prompt: 'What should we give the plant?', options: [{ kind: 'raindrop', label: 'water' }, { kind: 'cookie', label: 'cookie' }], answer: 0, skill: t.skill, hint: 'Plants drink water, not cookies!' }],
        ['propSwap', 'pl', 'plant', { stage: 3 }], ['s', friend, 'It grew a flower! Water and sunlight helped it grow.', 'excited']];
      break;
    case 'kindness':
      middle = [['s', friend, 'Oh no, I dropped all my flowers.', 'sad'],
        ['branch', { who: H, prompt: 'How can we help our friend?', options: [{ kind: 'hand', label: 'Help pick them up', say: 'Let us help pick them up together!' }, { kind: 'heart', label: 'Give a hug', say: 'A big hug makes everything better!' }] }],
        ['expr', friend, 'happy'], ['fx', 'hearts', { x: 700, y: 500 }], ['s', friend, 'Thank you! You are so kind.', 'excited']];
      break;
  }
  const outro = [['s', H, 'You were a wonderful helper, {name}!', 'excited', 'cheer'], ['fx', 'confetti', { x: 600, y: 300 }], ['sfx', 'tada'], ['n', 'The End.']];
  if (length === 'medium' && topic !== 'kindness') outro.unshift(['song', { count: 'count-to-ten', add: 'adding-song', sub: 'take-away-song', shapes: 'shape-song', letters: 'letter-sounds', rhyme: 'opposites', colors: 'rainbow-colors', needs: 'weather-song' }[topic], { singers: [H, friend] }]);
  return {
    id, series: SERIES_FOR[topic], title: `${CHARACTERS[H].name} and the ${THEMES[theme]} Surprise`, level: grade, minutes: length === 'medium' ? 4 : 3,
    objective: `${t.label} (${SKILL_MAP[t.skill]?.code || ''})`, skills: [t.skill], cast: [H, friend], souvenir: obj === 'fish' ? 'shell' : 'star',
    activity: 'Talk about the story with a grown-up: what was your favorite part?', thumb: { env: theme, cast: [H, friend] },
    generator: 'template', created: Date.now(), approved: false,
    scenes: [{ env: theme, music: theme === 'ocean' ? 'ocean' : theme === 'space' ? 'space' : 'kitty', cast: {}, steps: [...intro, ...middle, ...outro] }],
  };
}

// ---------- Claude generator (optional, parent's own key) ----------
export const CLAUDE_MODEL = 'claude-opus-5-5';
export const COST_NOTE = 'Claude Opus 5.5 costs $4 per million input tokens and $20 per million output tokens. One story uses roughly 4,000 input and 5,000–10,000 output tokens (including the model\'s thinking), so about US $0.12–$0.25 per story. You are billed by Anthropic on your own API account.';

const SYSTEM = `You write short, gentle animated story episodes for a 5-year-old (American Kindergarten / Grade 1). Output ONLY one JSON object, no prose.
Schema:
{"title": string, "objective": string, "activity": string (a short real-world activity with a grown-up),
 "vocab": [{"w": English word, "ar": Arabic translation}],
 "scenes": [{"env": one of ENVS, "cast": [character ids, max 3], "beats": [BEAT, ...]}]}
BEAT is one of:
 {"type":"narrate","text":...}
 {"type":"say","who":charId,"text":...,"expr":"happy|sad|surprised|excited|thinking|sleepy"}
 {"type":"move","who":charId,"x":250-950}
 {"type":"pose","who":charId,"pose":"idle|wave|dance|jump|cheer|clap|think|nod|sleep"}
 {"type":"sfx","name":"sparkle|magic|pop|chime|tada|whoosh|boing|splash|bubble|door|clap|rain|wind|meow|hoot|tweet|moo|baa|quack|buzz|ribbit|grow"}
 {"type":"prop","id":short id,"kind":PROP,"x":250-950,"y":200-650}
 {"type":"count","who":charId,"kind":PROP,"n":2-10,"prompt":...,"done":...}
 {"type":"choose","who":charId,"prompt":...,"options":[{"kind":PROP,"color":optional color name,"text":optional short label}],"answer":index,"hint":...}
Rules: 2-4 scenes, 30-60 beats total. Lines under 20 words, simple vocabulary, warm and positive, no scary content, no brands, no real people.
Use {name} where the child's name should be spoken. Include 2-3 "choose" or "count" moments that practice the objective; answers must be factually correct.
If the story uses magic, keep science facts real (say which part is pretend). Never ask the child for personal information. End with a natural, calm ending.`;

export async function generateWithClaude(params, apiKey, onProgress) {
  const t = STUDIO_TOPICS.find((x) => x.id === params.topic);
  const { default: Anthropic } = await import('https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@0.39.0/+esm');
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const chars = Object.keys(CHARACTERS).filter((c) => c !== 'avatar');
  const sys = SYSTEM.replace('ENVS', JSON.stringify(ENV_NAMES)).replace(/PROP/g, 'PROP') + `\nCharacter ids: ${chars.map((c) => `${c} (${CHARACTERS[c].full}: ${CHARACTERS[c].role})`).join('; ')}.\nPROP is one of: ${PROP_NAMES.join(', ')}.`;
  const user = `Write an episode. Learning goal: ${t.label} (${SKILL_MAP[t.skill].code}), level ${params.grade === '1' ? 'Grade 1' : 'Kindergarten'}. Main character: ${params.hero}. Setting: ${THEMES[params.theme]}. Length: ${params.length === 'medium' ? 'about 4 minutes (45-60 beats)' : 'about 3 minutes (30-40 beats)'}. Vocabulary: ${params.difficulty || 'simple'}.${params.notes ? ' Parent notes: ' + params.notes.slice(0, 300) : ''}`;
  onProgress && onProgress('Writing the story…');
  const stream = client.beta.messages.stream({
    model: CLAUDE_MODEL, max_tokens: 32000,
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    output_config: { effort: 'medium' },
    system: sys, messages: [{ role: 'user', content: user }],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error('Claude declined this request. Try a different topic or notes.');
  if (msg.stop_reason === 'max_tokens') throw new Error('The story was cut off. Try the shorter length.');
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  return compileBeats(json, params, t, msg.usage);
}

function compileBeats(j, params, t, usage) {
  const COLORS = ['red', 'pink', 'orange', 'yellow', 'green', 'blue', 'purple', 'white', 'brown', 'gold', 'turquoise'];
  const scenes = (j.scenes || []).slice(0, 5).map((sc) => {
    const cast = (sc.cast || []).filter((c) => CHARACTERS[c] && c !== 'avatar').slice(0, 3);
    const xs = cast.length === 1 ? [600] : cast.length === 2 ? [420, 780] : [330, 600, 870];
    const steps = [];
    for (const b of (sc.beats || []).slice(0, 70)) {
      const who = cast.includes(b.who) ? b.who : cast[0];
      const opt = (o) => ({ kind: PROP_NAMES.includes(o.kind) ? o.kind : 'star', opts: { ...(COLORS.includes(o.color) ? { color: o.color } : {}), ...(o.text ? { text: String(o.text).slice(0, 12) } : {}) }, label: o.text || o.kind });
      switch (b.type) {
        case 'narrate': steps.push(['n', String(b.text)]); break;
        case 'say': steps.push(['s', who, String(b.text), b.expr]); break;
        case 'move': steps.push(['move', who, clampN(b.x, 250, 950)]); break;
        case 'pose': steps.push(['pose', who, b.pose]); break;
        case 'sfx': steps.push(['sfx', b.name]); break;
        case 'prop': steps.push(['prop', String(b.id || 'p' + steps.length).slice(0, 12), PROP_NAMES.includes(b.kind) ? b.kind : 'star', { x: clampN(b.x, 250, 950), y: clampN(b.y, 200, 650), anim: 'bob' }]); break;
        case 'count': steps.push(['count', { who, kind: PROP_NAMES.includes(b.kind) ? b.kind : 'star', n: clampN(b.n, 2, params.grade === '1' ? 12 : 10), prompt: String(b.prompt), done: b.done, skill: t.skill }]); break;
        case 'choose': steps.push(['choose', { who, prompt: String(b.prompt), options: (b.options || []).slice(0, 4).map(opt), answer: clampN(b.answer, 0, Math.min(3, (b.options || []).length - 1)), hint: b.hint, skill: t.skill }]); break;
      }
    }
    return { env: ENV_NAMES.includes(sc.env) ? sc.env : params.theme, cast: Object.fromEntries(cast.map((c, i) => [c, { x: xs[i], y: CHARACTERS[c].float ? 650 : 790 }])), steps };
  });
  const cast = [...new Set(scenes.flatMap((s) => Object.keys(s.cast)))];
  return {
    id: 'studio-' + Date.now().toString(36), series: SERIES_FOR[params.topic], title: String(j.title || 'A New Adventure').slice(0, 70), level: params.grade,
    minutes: params.length === 'medium' ? 4 : 3, objective: String(j.objective || t.label).slice(0, 200), skills: [t.skill], cast,
    vocab: (j.vocab || []).slice(0, 8).filter((v) => v && v.w), activity: String(j.activity || '').slice(0, 200), souvenir: 'star',
    thumb: { env: scenes[0]?.env || params.theme, cast: cast.slice(0, 2) }, generator: 'claude', usage, created: Date.now(), approved: false, scenes,
  };
}
const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || a)));

// ---------- validation (runs on every generated story) ----------
const BLOCK = /\b(kill|dead|die|blood|gun|knife|weapon|hate|stupid|dumb|ugly|shut up|scary monster|monster|ghost|devil|beer|wine|password|address|phone number|secret from (your )?(mom|dad|parents))\b/i;
const OPS = new Set(['n', 's', 'move', 'enter', 'exit', 'pose', 'expr', 'face', 'cam', 'prop', 'propMove', 'propAnim', 'propSwap', 'remove', 'sfx', 'music', 'wait', 'fx', 'parallel', 'count', 'choose', 'find', 'branch', 'song', 'goto', 'rain', 'shake', 'night', 'cls']);
export function validate(ep) {
  const issues = [], warn = [];
  if (!ep.title) issues.push('Missing title');
  if (!ep.scenes?.length) issues.push('No scenes');
  let steps = 0, moments = 0;
  const texts = [];
  (ep.scenes || []).forEach((sc, i) => {
    if (!ENV_NAMES.includes(sc.env)) issues.push(`Scene ${i + 1}: unknown place "${sc.env}"`);
    const walk = (st) => {
      steps++;
      const [op, ...a] = st;
      if (!OPS.has(op)) issues.push(`Scene ${i + 1}: unknown action "${op}"`);
      if (op === 'n') texts.push(a[0]);
      if (op === 's') { texts.push(a[1]); if (!CHARACTERS[a[0]]) issues.push(`Unknown character "${a[0]}"`); }
      if (op === 'parallel') a[0].forEach(walk);
      if (op === 'song' && !SONGS.find((s) => s.id === a[0])) issues.push(`Unknown song "${a[0]}"`);
      if (['count', 'choose', 'find', 'branch'].includes(op)) {
        moments++; const o = a[0]; texts.push(o.prompt, o.hint, o.done, o.reveal);
        if (op === 'choose') {
          if (!o.options || o.options.length < 2) issues.push('A question has fewer than 2 choices');
          if (o.answer != null && (o.answer < 0 || o.answer >= o.options.length)) issues.push('A question points to a missing answer');
        }
        if (op === 'count' && (o.n > 20 || o.n < 1)) issues.push('Counting amount out of range');
      }
    };
    (sc.steps || []).forEach(walk);
  });
  texts.filter(Boolean).forEach((t) => {
    if (BLOCK.test(t)) issues.push(`Not suitable: "${t.slice(0, 60)}"`);
    if (t.split(/\s+/).length > 30) warn.push(`Long line: "${t.slice(0, 50)}…"`);
  });
  if (steps > 160) issues.push('Story is too long');
  if (moments === 0) warn.push('No interactive learning moments');
  if (moments > 6) warn.push('Many questions; the story may feel interrupted');
  return { ok: issues.length === 0, issues, warn, steps, moments };
}
