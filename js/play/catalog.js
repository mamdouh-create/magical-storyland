// Magical Playground catalog: every place and mini-game, its learning objective,
// curriculum skills, host character, and the story it brings to life.
// Modules are loaded on demand (js/play/<file>) to keep phones light.
//
// kind: 'guided'   short activity with learning objectives (records observations)
//       'free'     imaginative free play (no right or wrong, records nothing academic)
//       'creative' art and making
//       'movement' music, dancing and moving away from the screen
const G = (id, file, title, o) => ({ id, file, title, kind: 'guided', grade: 'K', ...o });

export const AREAS = [
  { id: 'letters', title: 'Letters & Words', host: 'lulu', env: 'garden', color: '#ff9fc4' },
  { id: 'numbers', title: 'Numbers & Counting', host: 'bunny', env: 'meadow', color: '#c9a7f5' },
  { id: 'shapes', title: 'Shapes, Colors & Puzzles', host: 'rainbow', env: 'sky', color: '#8cc8ff' },
  { id: 'science', title: 'Nature & Science', host: 'ollie', env: 'forest', color: '#6fd38a' },
  { id: 'music', title: 'Music & Moving', host: 'twinkle', env: 'stage', color: '#ffd65a' },
];

export const PLACES = [
  { id: 'bakery', file: 'places/bakery.js', title: "Kitty's Bakery", ar: 'مخبز القطة', kind: 'free', host: 'lulu', env: 'bakery', music: 'kitty',
    skills: ['math.cc.count-10', 'math.oa.add-5', 'math.oa.sub-5', 'math.g.shapes2d', 'ela.vocab.k', 'ela.directions'], grade: 'K',
    objective: 'Counting, adding and taking away with cupcakes; shapes and colors; following a recipe in order; bakery words.',
    thumb: { env: 'bakery', cast: ['lulu'], props: [{ kind: 'cupcake', x: 820, y: 560, s: 1.2 }] }, story: ['magic-bakery', 'bunny-birthday'] },
  { id: 'dressup', file: 'places/dressup.js', title: 'Princess Dress-Up Studio', ar: 'استوديو ملابس الأميرة', kind: 'free', host: 'bella', env: 'castle', music: 'princess',
    skills: ['math.patterns', 'ela.vocab.k'], grade: 'K',
    objective: 'Colors, patterns, matching and clothing words through open-ended dress-up. Every choice is a good choice.',
    thumb: { env: 'castle', cast: ['bella'], props: [{ kind: 'crown', x: 820, y: 420 }] } },
  { id: 'pets', file: 'places/pets.js', title: 'My Little Pets', ar: 'حيواناتي الصغيرة', kind: 'free', host: 'bunny', env: 'home', music: 'kitty',
    skills: ['sci.k.needs', 'life.hygiene', 'life.kindness'], grade: 'K',
    objective: 'Caring routines (feeding, washing, playing), what animals need, and gentle kindness. No timers and no neglect penalties.',
    thumb: { env: 'meadow', cast: ['bunny'], props: [{ kind: 'puppy', x: 820, y: 620 }] }, story: ['bubble-hands'] },
  { id: 'dollhouse', file: 'places/dollhouse.js', title: "{name}'s Dollhouse", ar: 'بيت الدمى', kind: 'free', host: 'bella', env: 'home', music: 'princess',
    skills: ['ela.vocab.k', 'math.g.position'], grade: 'K',
    objective: 'Imaginative play: move friends through six rooms, arrange furniture, and hear the English name of every object.',
    thumb: { env: 'home', cast: ['bella', 'lulu'], props: [{ kind: 'house', x: 600, y: 400, s: 1.4 }] }, story: ['dragon-shares'] },
  { id: 'art', file: 'places/art.js', title: 'Unicorn Art Studio', ar: 'مرسم وحيد القرن', kind: 'creative', host: 'rainbow', env: 'sky', music: 'unicorn',
    skills: [], grade: 'K',
    objective: 'Drawing, painting, coloring pages and stickers. Drawings can come alive in the magical world and are saved only on this device.',
    thumb: { env: 'sky', cast: ['rainbow'], props: [{ kind: 'shape', opts: { kind: 'heart', color: 'pink' }, x: 840, y: 420, s: 0.8 }] } },
  { id: 'dance', file: 'places/dance.js', title: "Fairy's Dance Party", ar: 'حفلة رقص الجنية', kind: 'movement', host: 'twinkle', env: 'stage', music: 'stage',
    skills: ['life.music'], grade: 'K',
    objective: 'Dancing, clapping, stretching, freeze dance and sing-alongs away from the screen. No camera, no movement tracking.',
    thumb: { env: 'stage', cast: ['twinkle', 'bunny'], props: [{ kind: 'note', x: 600, y: 320 }] }, story: ['big-concert', 'sleepy-cloud'] },
  { id: 'treasure', file: 'places/treasure.js', title: 'Magical Treasure Hunt', ar: 'البحث عن الكنز', kind: 'guided', host: 'ollie', env: 'forest', music: 'forest',
    skills: ['ela.listen.details', 'ela.vocab.k', 'math.cc.count-10', 'math.g.shapes2d', 'math.g.position'], grade: 'K',
    objective: 'Listen to spoken clues and explore animated scenes to find hidden objects: words, numbers, colors, shapes and position words.',
    thumb: { env: 'forest', cast: ['ollie'], props: [{ kind: 'present', x: 840, y: 600 }] } },
  { id: 'market', file: 'places/market.js', title: "{name}'s Little Supermarket", ar: 'السوبرماركت الصغير', kind: 'guided', host: 'bunny', env: 'home', music: 'kitty',
    skills: ['math.cc.count-10', 'math.md.sort', 'math.1.word-problems', 'ela.directions', 'ela.vocab.k'], grade: 'K',
    objective: 'Follow a spoken shopping list, count products, sort them, and pay with simple coins (Grade 1 money and adding).',
    thumb: { env: 'home', cast: ['bunny'], props: [{ kind: 'basket', x: 830, y: 620 }] } },
];

export const GAMES = [
  // ---- Letters & words (Lulu) ----
  G('letter-catcher', 'games/letter-catcher.js', 'Flying Letter Catcher', { area: 'letters', host: 'lulu', env: 'garden', music: 'kitty', ar: 'التقط الحروف الطائرة',
    skills: ['ela.letters.upper', 'ela.letters.lower', 'ela.sounds.initial'], objective: 'Recognize upper- and lowercase letters and match letters to their sounds.',
    thumb: { env: 'garden', cast: ['lulu'], props: [{ kind: 'letter', opts: { text: 'B', color: '#ffd65a' }, x: 830, y: 360, anim: 'float' }] }, story: ['alphabet-garden'] }),
  G('phonics-bubbles', 'games/phonics-bubbles.js', 'Phonics Bubble Pop', { area: 'letters', host: 'lulu', env: 'bathroom', music: 'kitty', ar: 'فقاعات الأصوات',
    skills: ['ela.sounds.initial', 'ela.letters.upper'], objective: 'Hear a beginning sound and pop the bubbles with pictures or letters that start with it.',
    thumb: { env: 'bathroom', cast: ['lulu'], props: [{ kind: 'bubble', x: 830, y: 380, s: 2 }] }, story: ['letter-parade'] }),
  G('word-train', 'games/word-train.js', 'Magical Word Train', { area: 'letters', host: 'lulu', env: 'meadow', music: 'kitty', ar: 'قطار الكلمات',
    skills: ['ela.cvc', 'ela.1.blends', 'ela.1.digraphs'], grade: 'K-1', objective: 'Blend sounds and build simple words by loading letter cars onto the train.',
    thumb: { env: 'meadow', cast: ['lulu'], props: [{ kind: 'engine', x: 820, y: 620, s: 0.9 }] }, story: ['word-train'] }),
  G('letter-trace', 'games/tracing.js', 'Letter Tracing', { area: 'letters', host: 'lulu', env: 'classroom', music: 'kitty', ar: 'تتبع الحروف',
    skills: ['ela.write.letters'], objective: 'Form uppercase and lowercase letters by tracing their strokes (handwriting readiness).',
    thumb: { env: 'classroom', cast: ['lulu'], props: [{ kind: 'letter', opts: { text: 'A' }, x: 830, y: 400 }] }, story: ['letter-a'] }),
  G('picture-word', 'games/picture-word.js', 'Picture and Word Match', { area: 'letters', host: 'lulu', env: 'classroom', music: 'kitty', ar: 'طابق الصورة بالكلمة',
    skills: ['ela.cvc', 'ela.sight.k', 'ela.vocab.k'], objective: 'Read simple words and match them to their pictures.',
    thumb: { env: 'classroom', cast: ['lulu'], props: [{ kind: 'word', opts: { text: 'cat' }, x: 830, y: 400, s: 0.9 }] } }),
  G('rhyme-frogs', 'games/rhyme-frogs.js', 'Rhyming Frogs', { area: 'letters', host: 'lulu', env: 'forest', music: 'forest', ar: 'ضفادع القافية',
    skills: ['ela.rhyme'], objective: 'Hear and recognize rhyming words (cat and hat, bee and tree).',
    thumb: { env: 'forest', cast: ['lulu'], props: [{ kind: 'frog', x: 830, y: 620 }] } }),
  G('spelling', 'games/spelling.js', 'Little Speller', { area: 'letters', host: 'lulu', env: 'classroom', music: 'kitty', ar: 'التهجئة',
    skills: ['ela.cvc', 'ela.sounds.initial'], grade: 'K-1', objective: 'Spell simple words by finding the missing letter, then whole words, with letter blocks.',
    thumb: { env: 'classroom', cast: ['lulu'], props: [{ kind: 'block', opts: { text: 'S' }, x: 830, y: 560 }] } }),
  G('sentence', 'games/sentence.js', 'Sentence Builder', { area: 'letters', host: 'bella', env: 'castle', music: 'princess', ar: 'بناء الجمل', grade: '1',
    skills: ['ela.1.sentence', 'ela.1.sight', 'ela.1.punctuation'], objective: 'Put word clouds in order to build and read a sentence, ending with a period or question mark.',
    thumb: { env: 'sky', cast: ['bella'], props: [{ kind: 'word', opts: { text: 'I see' }, x: 830, y: 380, s: 0.8 }] } }),
  G('story-sequence', 'games/story-sequence.js', 'Story Order', { area: 'letters', host: 'bella', env: 'castle', music: 'princess', ar: 'ترتيب القصة',
    skills: ['ela.1.retell', 'ela.story.elements'], grade: 'K-1', objective: 'Retell a story by putting picture cards in order: first, next, last.',
    thumb: { env: 'castle', cast: ['bella'], props: [{ kind: 'book', x: 830, y: 420 }] } }),
  G('memory-cards', 'games/memory-cards.js', 'Magic Memory Cards', { area: 'shapes', host: 'rainbow', env: 'sky', music: 'unicorn', ar: 'بطاقات الذاكرة',
    skills: ['ela.letters.lower', 'ela.vocab.k', 'math.cc.numerals'], objective: 'Remember where things are and match pairs: pictures, letters (A and a) and numbers to dots.',
    thumb: { env: 'sky', cast: ['rainbow'], props: [{ kind: 'heart', x: 820, y: 400 }] }, story: ['star-blanket'] }),
  G('daily-routine', 'games/daily-routine.js', 'My Day in Order', { area: 'science', host: 'bunny', env: 'home', music: 'kitty', ar: 'روتيني اليومي',
    skills: ['life.routines', 'life.hygiene', 'math.1.time'], objective: 'Put morning, bath-time and bedtime routines in order.',
    thumb: { env: 'home', cast: ['bunny'], props: [{ kind: 'toothbrush', x: 830, y: 420 }] }, story: ['first-school-day'] }),
  // ---- Numbers (Bunny Boo / Bella) ----
  G('number-trace', 'games/tracing.js', 'Number Tracing', { area: 'numbers', host: 'bunny', env: 'classroom', music: 'kitty', ar: 'تتبع الأرقام',
    skills: ['math.cc.write', 'math.cc.count-10'], objective: 'Write numbers 0–10 by tracing their strokes, then count that many.',
    thumb: { env: 'classroom', cast: ['bunny'], props: [{ kind: 'number', opts: { text: 3 }, x: 830, y: 400 }] } }),
  G('butterfly-count', 'games/butterfly-count.js', 'Butterfly Counting', { area: 'numbers', host: 'bunny', env: 'garden', music: 'kitty', ar: 'عد الفراشات',
    skills: ['math.cc.count-10', 'math.cc.count-20', 'math.cc.numerals'], objective: 'Count moving butterflies one by one into a jar, to 10 and then 20.',
    thumb: { env: 'garden', cast: ['bunny'], props: [{ kind: 'butterfly', x: 830, y: 380, anim: 'fly' }] }, story: ['talking-butterflies'] }),
  G('unicorn-add', 'games/unicorn-add.js', 'Unicorn Addition', { area: 'numbers', host: 'rainbow', env: 'sky', music: 'unicorn', ar: 'جمع وحيد القرن',
    skills: ['math.oa.add-5', 'math.oa.add-10', 'math.1.add-20'], grade: 'K-1', objective: 'Put two groups together and find how many in all (within 5, 10, then 20).',
    thumb: { env: 'sky', cast: ['rainbow'], props: [{ kind: 'gem', x: 830, y: 420 }] } }),
  G('cupcake-subtract', 'games/cupcake-subtract.js', 'Cupcake Take-Away', { area: 'numbers', host: 'lulu', env: 'bakery', music: 'kitty', ar: 'طرح الكب كيك',
    skills: ['math.oa.sub-5', 'math.1.sub-20', 'math.1.word-problems'], grade: 'K-1', objective: 'Take away by feeding friends, then find how many are left.',
    thumb: { env: 'bakery', cast: ['lulu'], props: [{ kind: 'cupcake', x: 830, y: 560 }] }, story: ['missing-apples'] }),
  G('compare-numbers', 'games/compare-numbers.js', 'More or Fewer Clouds', { area: 'numbers', host: 'puffy', env: 'sky', music: 'unicorn', ar: 'أكثر أو أقل',
    skills: ['math.cc.compare', 'math.1.compare'], grade: 'K-1', objective: 'Compare groups and numbers: more, fewer, the same, and two-digit numbers.',
    thumb: { env: 'sky', cast: ['puffy'], props: [{ kind: 'cloud', x: 830, y: 380 }] }, story: ['castle-numbers'] }),
  G('tens-ones', 'games/tens-ones.js', 'Tens and Ones Builders', { area: 'numbers', host: 'bunny', env: 'meadow', music: 'kitty', ar: 'العشرات والآحاد', grade: '1',
    skills: ['math.1.place-value', 'math.cc.count-100'], objective: 'Build two-digit numbers with ten-sticks and single cubes.',
    thumb: { env: 'meadow', cast: ['bunny'], props: [{ kind: 'block', opts: { text: '10' }, x: 830, y: 560 }] } }),
  G('magic-clock', 'games/magic-clock.js', 'The Magical Clock', { area: 'numbers', host: 'bella', env: 'castle', music: 'princess', ar: 'الساعة السحرية', grade: '1',
    skills: ['math.1.time', 'life.routines'], objective: 'Tell and set time to the hour and half-hour by moving the clock hands.',
    thumb: { env: 'castle', cast: ['bella'], props: [{ kind: 'clock', opts: { hour: 3 }, x: 830, y: 400 }] }, story: ['talking-clock'] }),
  G('bridge-ten', 'games/bridge-ten.js', 'Build the Star Bridge', { area: 'numbers', host: 'bella', env: 'sky', music: 'unicorn', ar: 'جسر العشرة',
    skills: ['math.oa.make-10', 'math.oa.add-10'], objective: 'Find the number that makes 10 to finish each bridge so friends can cross.',
    thumb: { env: 'sky', cast: ['bella'], props: [{ kind: 'star', x: 830, y: 420 }] }, story: ['ten-golden-stars'] }),
  G('shopping', 'games/shopping.js', 'Coin Shop', { area: 'numbers', host: 'bunny', env: 'home', music: 'kitty', ar: 'متجر العملات', grade: 'K-1',
    skills: ['math.cc.count-10', 'math.oa.add-10', 'math.1.word-problems'], objective: 'Pay for toys and treats by counting coins (ones, then fives and tens).',
    thumb: { env: 'home', cast: ['bunny'], props: [{ kind: 'coin', x: 830, y: 420 }] } }),
  // ---- Shapes, colors & puzzles (Rainbow) ----
  G('shape-match', 'games/shape-match.js', 'Shape Castle', { area: 'shapes', host: 'bella', env: 'castle', music: 'princess', ar: 'قلعة الأشكال',
    skills: ['math.g.shapes2d', 'math.g.shapes3d'], objective: 'Name and match flat and solid shapes by fitting them into the castle windows.',
    thumb: { env: 'castle', cast: ['bella'], props: [{ kind: 'shape', opts: { kind: 'triangle', color: 'yellow' }, x: 830, y: 420 }] }, story: ['kingdom-shapes'] }),
  G('rainbow-pattern', 'games/rainbow-pattern.js', 'Rainbow Painter & Patterns', { area: 'shapes', host: 'rainbow', env: 'sky', music: 'unicorn', ar: 'ألوان وأنماط قوس قزح',
    skills: ['math.patterns', 'ela.vocab.k'], objective: 'Paint the rainbow in order, name colors, and continue AB, ABB and ABC patterns.',
    thumb: { env: 'sky', cast: ['rainbow'], props: [] }, story: ['lost-rainbow'] }),
  G('color-sort', 'games/color-sort.js', 'Color Sorting', { area: 'shapes', host: 'rainbow', env: 'meadow', music: 'unicorn', ar: 'فرز الألوان',
    skills: ['math.md.sort', 'ela.vocab.k'], objective: 'Sort objects into baskets by color, then by kind and size.',
    thumb: { env: 'meadow', cast: ['rainbow'], props: [{ kind: 'basket', x: 830, y: 620 }] }, story: ['rainbow-bridge'] }),
  G('jigsaw', 'games/jigsaw.js', 'Moving Picture Puzzles', { area: 'shapes', host: 'twinkle', env: 'space', music: 'space', ar: 'ألغاز الصور',
    skills: ['math.g.position'], objective: 'Put puzzle pieces in place to bring a story picture to life (spatial reasoning).',
    thumb: { env: 'space', cast: ['twinkle'], props: [{ kind: 'planet', x: 830, y: 380 }] }, story: ['moon-journey', 'moon-lullaby'] }),
  // ---- Science (Ollie / Mimi) ----
  G('animal-sounds', 'games/animal-sounds.js', 'Who Is Singing?', { area: 'science', host: 'ollie', env: 'meadow', music: 'forest', ar: 'من يصدر هذا الصوت؟',
    skills: ['sci.animals', 'ela.listen.details'], objective: 'Listen to animal sounds and find which animal made each one.',
    thumb: { env: 'meadow', cast: ['ollie'], props: [{ kind: 'cow', x: 840, y: 600 }] }, story: ['big-concert'] }),
  G('habitats', 'games/habitats.js', 'Animal Homes', { area: 'science', host: 'ollie', env: 'forest', music: 'forest', ar: 'بيوت الحيوانات',
    skills: ['sci.k.habitats', 'sci.1.young'], grade: 'K-1', objective: 'Move animals to where they live, and match baby animals to their parents.',
    thumb: { env: 'forest', cast: ['ollie'], props: [{ kind: 'nest', x: 830, y: 420 }] } }),
  G('plant-grow', 'games/plant-grow.js', 'Magic Seed Garden', { area: 'science', host: 'ollie', env: 'garden', music: 'forest', ar: 'حديقة البذرة السحرية',
    skills: ['sci.plants', 'sci.k.needs', 'sci.k.sun'], objective: 'Plant seeds and give them water and sunlight; watch them grow through each stage.',
    thumb: { env: 'garden', cast: ['ollie'], props: [{ kind: 'plant', opts: { stage: 2 }, x: 830, y: 560 }] }, story: ['little-seed'] }),
  G('light-shadow', 'games/light-shadow.js', 'Light and Shadow', { area: 'science', host: 'twinkle', env: 'meadow', envOpts: {}, music: 'forest', ar: 'الضوء والظل', grade: '1',
    skills: ['sci.1.light', 'sci.k.sun'], objective: 'Move the light and see shadows change; match objects to their shadows; find light sources.',
    thumb: { env: 'meadow', cast: ['twinkle'], props: [{ kind: 'sun', x: 830, y: 300 }] }, story: ['fairy-shadow'] }),
  G('sound-boxes', 'games/sound-boxes.js', 'Mystery Sound Boxes', { area: 'science', host: 'ollie', env: 'classroom', music: 'science', ar: 'صناديق الأصوات', grade: 'K-1',
    skills: ['sci.1.sound', 'sci.senses'], objective: 'Shake boxes and match the ones that sound the same; loud and soft, high and low.',
    thumb: { env: 'classroom', cast: ['ollie'], props: [{ kind: 'present', x: 830, y: 560 }] } }),
  G('ocean-explorer', 'games/ocean-explorer.js', "Mimi's Ocean Explorer", { area: 'science', host: 'mimi', env: 'ocean', music: 'ocean', ar: 'مستكشف المحيط',
    skills: ['sci.ocean', 'sci.k.habitats', 'math.cc.count-10'], objective: 'Explore the sea, hear the names of ocean animals, then find and count them.',
    thumb: { env: 'ocean', cast: ['mimi'], props: [{ kind: 'fish', x: 840, y: 400, anim: 'float' }] }, story: ['mermaid-ocean'] }),
  G('hidden-objects', 'games/hidden-objects.js', 'Hidden Object Adventures', { area: 'shapes', host: 'bella', env: 'castle', music: 'princess', ar: 'الأشياء المخفية',
    skills: ['ela.listen.details', 'ela.vocab.k', 'math.g.position'], objective: 'Listen to clues and search the scene (behind doors, under beds) to find hidden things.',
    thumb: { env: 'castle', cast: ['bella'], props: [{ kind: 'crown', x: 830, y: 420 }] }, story: ['missing-crown'] }),
  // ---- Music & moving (Twinkle) ----
  G('rhythm', 'games/rhythm.js', 'Twinkle Rhythm Echo', { area: 'music', host: 'twinkle', env: 'stage', music: null, ar: 'إيقاع الجنية',
    skills: ['life.music', 'ela.syllables'], objective: 'Listen to a beat and echo it on the drum; clap syllables in names and words.',
    thumb: { env: 'stage', cast: ['twinkle'], props: [{ kind: 'drum', x: 830, y: 600 }] } }),
];

export const ALL = [...PLACES, ...GAMES];
// titles such as "{name}'s Dollhouse" read the child's name from this device's profile when shown
const childName = () => { try { return JSON.parse(localStorage.getItem('tms:profile') || '{}').name || 'My'; } catch { return 'My'; } };
for (const m of ALL) if (m.title.includes('{name}')) { const raw = m.title; Object.defineProperty(m, 'title', { get: () => raw.replace('{name}', childName()), enumerable: true }); }
export const byId = (id) => ALL.find((x) => x.id === id);

// Story -> playground link (every episode in the library has one).
export const STORY_LINKS = {
  'letter-a': 'letter-trace', 'magic-bakery': 'bakery', 'alphabet-garden': 'letter-catcher', 'word-train': 'word-train',
  'missing-crown': 'hidden-objects', 'talking-clock': 'magic-clock', 'kingdom-shapes': 'shape-match', 'castle-numbers': 'compare-numbers',
  'ten-golden-stars': 'bridge-ten', 'lost-rainbow': 'rainbow-pattern', 'rainbow-bridge': 'color-sort', 'fairy-shadow': 'light-shadow',
  'talking-butterflies': 'butterfly-count', 'little-seed': 'plant-grow', 'mermaid-ocean': 'ocean-explorer', 'moon-journey': 'jigsaw',
  'missing-apples': 'cupcake-subtract', 'big-concert': 'animal-sounds', 'letter-parade': 'phonics-bubbles', 'bunny-birthday': 'bakery',
  'dragon-shares': 'dollhouse', 'first-school-day': 'daily-routine', 'bubble-hands': 'pets', 'sleepy-cloud': 'dance',
  'moon-lullaby': 'jigsaw', 'star-blanket': 'memory-cards',
};
// Optional level to open when coming from a specific story (index into that game's levels, matched by level.story).
export function linkFor(epId, ep) {
  if (STORY_LINKS[epId]) return byId(STORY_LINKS[epId]);
  if (ep && ep.kind === 'song') return byId('dance');
  return null;
}

const modCache = {};
export async function loadDef(meta) {
  if (!modCache[meta.file]) modCache[meta.file] = import('./' + meta.file).then((m) => m.default);
  const d = await modCache[meta.file];
  // one module can serve two catalog entries (letter and number tracing)
  return d.variants ? d.variants[meta.id] : d;
}
