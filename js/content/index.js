// Content library: series registry + all episodes (curated) + parent-approved studio episodes.
import princess from './ep-princess.js';
import lulu from './ep-lulu.js';
import rainbow from './ep-rainbow.js';
import science from './ep-science.js';
import sing from './ep-sing.js';
import bedtime from './ep-bedtime.js';
import world from './ep-world.js';
import { SONGS } from './songs.js';
import { store } from '../util.js';

export const SERIES = [
  { id: 'princess', title: 'Princess {name}\'s Adventures', short: 'Princess Stories', host: 'bella', env: 'castle', color: '#c9a7f5', focus: 'Numbers, counting, shapes, time and problem-solving' },
  { id: 'lulu', title: 'Lulu\'s Little Adventures', short: 'Kitty Stories', host: 'lulu', env: 'garden', color: '#ff9fc4', focus: 'Letters, sounds, rhymes, words and listening' },
  { id: 'rainbow', title: 'Rainbow\'s Magical World', short: 'Unicorn Stories', host: 'rainbow', env: 'sky', color: '#8cc8ff', focus: 'Colors, patterns, shapes and imagination' },
  { id: 'science', title: 'Little Science Explorers', short: 'Science Adventures', host: 'ollie', env: 'forest', color: '#6fd38a', focus: 'Animals, plants, weather, light, sound and the body' },
  { id: 'sing', title: 'Sing Along with {name}', short: 'Sing and Dance', host: 'twinkle', env: 'stage', color: '#ffd65a', focus: 'Songs for letters, numbers, colors, shapes and habits' },
  { id: 'bedtime', title: 'Magical Bedtime Stories', short: 'Bedtime Stories', host: 'puffy', env: 'bedroom', color: '#7d6bb5', focus: 'Calm stories with gentle words and soft music' },
  { id: 'world', title: '{name}\'s Little World', short: 'My Little World', host: 'bunny', env: 'home', color: '#ffb27a', focus: 'Kindness, sharing, feelings, hygiene and routines' },
];

// Every song also plays on its own as a short "Sing and Dance" performance.
const songEpisodes = SONGS.map((s) => ({
  id: 'song-' + s.id, kind: 'song', series: 'sing', title: s.title, level: s.level || 'K', minutes: 2,
  objective: `Sing-along: ${s.title}`, skills: [s.skill, 'life.music'], cast: s.singers, souvenir: 'note', calm: !!s.calm,
  activity: s.calm ? 'Hum the song softly with a grown-up before sleep.' : 'Sing it again and do the actions with your family!',
  thumb: { env: s.calm ? 'bedroom' : 'stage', cast: s.singers },
  scenes: [{ env: s.calm ? 'bedroom' : 'stage', music: null, cast: Object.fromEntries(s.singers.map((c, i) => [c, { x: s.singers.length === 1 ? 600 : 420 + i * 360, y: 790 }])),
    steps: [
      ['s', s.singers[0], s.calm ? 'Hello, {name}. Let us sing a soft and sleepy song.' : `Hello, {name}! Let us sing ${s.title}! Sing with us!`, 'happy', 'wave'],
      ['song', s.id],
      ['s', s.singers[1] || s.singers[0], s.calm ? 'Sweet dreams, {name}.' : 'You are a super singer, {name}! Give yourself a clap!', 'excited'],
      ...(s.calm ? [] : [['sfx', 'clap']]),
    ] }],
}));

export function studioEpisodes() { return store.get('studio', []).filter((e) => e.approved); }

export function allEpisodes() {
  return [...princess, ...lulu, ...rainbow, ...science, ...sing, ...bedtime, ...world, ...songEpisodes, ...studioEpisodes()];
}
export { SONGS };
