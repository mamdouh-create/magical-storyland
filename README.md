# Magical Storyland

An animated, voice-first story app for a 5-year-old (KG3 to Grade 1, American curriculum), built as an installable web app (PWA) for Android phones, iPhones and tablets.

The child's name is typed in by a grown-up on first launch and stored only on that device. Nothing personal is in the source code.

## What is in it

| Area | What it does |
|---|---|
| **Stories** | Animated episodes in 7 series. Characters move, talk with highlighted subtitles, and stop to let the child count, choose, find or decide. |
| **Songs** | 22 original sing-along songs, each also playable on its own. |
| **Magical Playground** | A map of 8 places to play (Kitty's Bakery, Princess Dress-Up Studio, My Little Pets, [child]'s Dollhouse, Unicorn Art Studio, Fairy's Dance Party, Magical Treasure Hunt, Little Supermarket) plus 32 guided learning games, 176 levels and activities in all. Every major story has a "Play in the story world" button that opens a linked game. See `docs/PLAYGROUND.md`. |
| **Today's Magical Adventure** | An optional daily path: a story, telling it back, a linked game, then making or moving. The parent sets the length; the child can pick, skip or stop at any time. |
| **My Videos** | YouTube videos a grown-up has approved. In the Videos tab of the grown-ups area, paste channel links; the app reads each channel's recent uploads and suggests suitable ones (see below). Nothing reaches the child until a grown-up approves it. |
| **My Magical Castle** | A room the child decorates: souvenirs from finished stories, wall colors, a plant that grows, kittens, a music box, an avatar dress-up and a drawing pad. |
| **Grown-ups area** (PIN) | Weekly summary, skill progress against Common Core and NGSS, settings, story previews, data export and delete, and the Story Studio. |
| **Story Studio** (PIN) | Makes new stories with a free built-in builder, or with Claude if the parent adds their own API key. Every new story is checked automatically and stays hidden until a parent previews and approves it. |

Healthy-design rules the code follows: nothing plays automatically after a story ends; there are no streaks, ads, purchases, rankings or push notifications; the child never sees scores; there is an optional daily time limit; and the microphone and camera are never used.

## Run it locally

Any static file server works. There is no build step.

```bash
python3 dev/serve.py 8766
```

Then open <http://localhost:8766>. The dev server sends no-cache headers so edits show immediately.

Developer pages, served by the same server:

- `/dev/gallery.html`: every character, prop and world. Add `?pose=dance&expr=excited&talk=1` to check animations.
- `/dev/validate.html`: strict check of every episode (unknown props, characters off stage, missing answers, skill ids, estimated length).
- `/dev/play.html?g=<game-or-place-id>&l=<level>&mute=1&auto=1&speed=8`: opens one playground game or place directly, on a throwaway profile.
- `/?ep=<episode-id>&speed=8`: fast-forward test of one episode. This only works on `localhost`, and voices must be turned off in Settings for the speed-up to apply to speech.

## Deploy

Upload the folder to any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages, a plain web server). HTTPS is required for the service worker and "Add to Home Screen". Exclude `dev/` if you like; the app never loads it.

After changing any file, raise `CACHE` in `sw.js` (for example `storyland-v3`) so installed copies pick up the update. A new file that the app loads must also be added to `SHELL` in `sw.js` so it works offline.

Install on a phone: open the URL, then on iPhone use **Share → Add to Home Screen**, or on Android use the browser menu's **Install app**.

## How it is built

Plain JavaScript modules, SVG and the Web Audio API. There are no frameworks and no build tools.

```
index.html, manifest.webmanifest, sw.js   PWA shell and offline cache
css/app.css                               layout, character animation system, player, parent area
js/app.js                                 screens: setup, splash, home, shelves, episode sheet, end and rest screens
js/engine/player.js                       turns episode data into animated, voiced, interactive scenes
js/art/characters.js                      9 original character rigs plus the child's avatar
js/art/props.js, js/art/backgrounds.js    about 90 props and 15 worlds, all drawn in code
js/audio.js                               synthesized music themes, song grooves, sound effects, speech
js/progress.js                            observations, skill status, recommendations, weekly summary
js/data/curriculum.js                     about 75 skills mapped to CCSS / NGSS codes
js/content/*.js                           episodes (one file per series) and songs
js/castle.js, js/parent.js, js/studio.js  castle, grown-ups area, story studio
js/play/kit.js                            game stage: actors, sprites, speech, drag/tap input, retries, hints, records
js/play/catalog.js                        every place and game, its skills, objective and linked stories
js/play/playground.js, js/play/journey.js the playground map, level picker and Today's Magical Adventure
js/play/games/*.js, js/play/places/*.js   one file per game or place
js/play/art/*.js                          extra drawings used by the games
```

### Characters and animation

Each character is an SVG "rig" with named parts (head, eyes, mouth shapes, arms, legs, tail, wings). CSS classes switch poses (`idle`, `walk`, `dance`, `wave`, `cheer`, `jump`, `clap`, `think`, `sleep`, `swim`, `fly`, …) and expressions (`happy`, `sad`, `surprised`, `excited`, `thinking`, `sleepy`). While a character speaks, its mouth moves and its words light up in the subtitles.

### Episode format

An episode is a plain object. Each scene has a world, a cast, props and a list of steps:

```js
{
  id: 'missing-crown', series: 'princess', title: 'The Princess and the Missing Crown', level: 'K',
  objective: '…', skills: ['math.cc.count-10', 'math.g.shapes2d'], souvenir: 'crown',
  vocab: [{ w: 'crown', ar: 'تاج' }], activity: 'Make a paper crown…',
  scenes: [{
    env: 'castle', music: 'princess', cast: { bella: { x: 700, y: 790 } },
    steps: [
      ['n', 'Once upon a time…'],                                     // narrator line
      ['s', 'bella', 'Hello, {name}!', 'happy', 'wave'],             // character line, expression, pose
      ['count', { who: 'bella', kind: 'gem', n: 5, prompt: 'Tap each gem!', skill: 'math.cc.count-10' }],
      ['choose', { prompt: 'How many eggs?', options: [...], answer: 1, hint: '…', reveal: '…', skill: '…' }],
      ['song', 'count-to-ten', { singers: ['bella', 'bunny'] }],
    ],
  }],
}
```

Other steps: `move`, `enter`, `exit`, `pose`, `expr`, `face`, `cam` (pan and zoom), `prop`, `propMove`, `propSwap`, `remove`, `sfx`, `music`, `wait`, `fx` (sparkles, hearts, confetti), `parallel`, `find`, `branch` (story choice), `goto`, `shake`, `night`, `cls`. `js/engine/player.js` is the reference; `dev/validate.html` checks all of them.

To add an episode, add it to the right `js/content/ep-*.js` file, open `/dev/validate.html`, fix anything it reports, then play it with `/?ep=<id>&speed=8`.

### Learning records

Only answers given during interactive moments count, never watching time. A skill moves through **Not yet explored → Beginning → Developing → Demonstrated consistently → Ready for the next challenge**. "Demonstrated consistently" needs at least 3 answers given without help, on 2 or more days, with recent accuracy of 75% or higher. Previews, "just listen" mode and audio-only mode record nothing. The child never sees any of this.

## My Videos (YouTube)

- **Adding videos:** Grown-ups area → Videos. Paste a channel link (`youtube.com/@name`, `/channel/…`, `/user/…`, `/c/…`), a playlist link, or a single video link.
- **Picks:** reading whole channels needs the parent's own free YouTube Data API key, stored only on the device. The app reads up to 100 recent uploads per channel and suggests up to 12 that are embeddable, public, not live, not Shorts, not age-restricted, within the length limit (15 minutes by default), with no word from a short scary-word list in the title. "Made for kids" videos come first, and other videos are left out by default. These are simple automatic checks, not a review, so the parent approves each video (or presses "Approve all suggested"). Single video links work without a key.
- **Playing:** youtube-nocookie.com embed with YouTube's controls hidden. The video starts only when the child taps it; there's no autoplay. Taps on YouTube's title and logo are blocked, so the child can't leave the app. The app closes the video just before YouTube's end screen of suggested videos and shows its own "The end!" card. Nothing plays next.
- **Limits and records:** video time counts toward the daily limit and is saved while it plays, so the limit can stop a long video. Grown-ups see video minutes in the Overview. Video watching is never counted as learning.
- **Offline:** videos need the internet. Without it, the app says so and the stories and games still work.
- **YouTube's terms:** the YouTube API terms ask apps not to block or change the player's own features. This app hides the controls and covers the player with a layer that catches taps, to stop a 5-year-old leaving the app. That suits a private family app; it may not be acceptable for a public or commercial one.

## Story Studio and costs

- **Free builder:** assembles short stories from tested templates (counting, adding, taking away, shapes, letter sounds, rhymes, colors, what living things need, kindness). It costs nothing and works offline.
- **Claude (optional, paid by the parent):** the parent pastes their own Anthropic API key, which is stored only on that device and sent only to Anthropic. It uses Claude Opus 5.5 (`claude-opus-5-5`, $4 per million input tokens and $20 per million output tokens), so one story costs about **US $0.12–$0.25**. Claude returns a structured story. The app compiles it, checks it with a blocklist and the same structural check as above, and keeps it hidden until a parent previews and approves it. Nothing generated reaches the child unreviewed.

Hosting is free on any of the static hosts above. No paid service is turned on by the app.

## Known limits

- **Voices** come from the device's built-in text-to-speech, so they differ between phones and are less expressive than recorded actors. Songs are rhythmic chants over the music, not sung melodies.
- **Episode count:** the library is well below the 60-episode target in the brief. The aim was fewer, complete, checked episodes. See `docs/CURRICULUM.md` for the list.
- **No cloud sync:** each device keeps its own records. Use Export / Import in the grown-ups area to move them.
- **Not independently validated:** curriculum codes are mapped by hand and have not been reviewed by an educator.
- **Games are judged by taps and drags, not timing.** Nothing depends on speed. Results recorded from guided games are kept apart from story answers, and each is marked as done alone, after a retry, or with help.
- **Testing** was done in a desktop browser and a simulated phone screen. See `docs/QA.md` for exactly what was and wasn't tested.
