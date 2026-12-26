# QA report

This report covers what was actually tested and how. The stories were tested on 3 December 2026; the Magical Playground, on 4 December 2026, is covered in its own section below.

**Short version:** everything below was tested in a desktop browser (Chromium, in the Claude desktop app for the stories and headless Chromium for the playground), including simulated phone screens. Nothing was tested on a real iPhone, Android phone or tablet. Real-device testing is still to do; there is a checklist at the end.

## Automated checks

| Check | Tool | Result |
|---|---|---|
| Structure of all 26 story episodes: valid worlds, characters, props, sounds, songs, skill ids; answers exist; tap targets are on stage; characters only speak when on stage | `dev/validate.html` | 26 of 26 pass, 0 warnings |
| Every episode played start to finish with automatic taps, muted, at 10× speed: no script errors, no stalls, reaches the end | `dev/autoplay.html` | 26 of 26 finish (after one fix, below) |
| Wrong answers first, so hint and "let's tap it together" paths run | `dev/autoplay.html?wrong=1` on 3 episodes | Pass |
| Characters standing outside the safe area (x 230–970) while speaking | same harness | None, apart from Bella's deliberate walk-in from off-screen in "The Missing Crown" |

## Bugs found and fixed during testing

- **Story-choice taps lost:** a tap on a choice card made while the character was still asking the question was ignored, and the first full auto-run stalled on it in "Bunny's Birthday Party". Cards now stay slightly faded and untappable until the question has been heard, then wake up.
- **Bedtime song too lively:** the calm bedtime song ended with confetti, a "tada" and cheering. Calm songs and bedtime stories now end with a soft chime and sparkles.
- **Characters in wrong poses:** in the "cheer" and "dance" poses, raised arms hid behind characters' heads. The angles were corrected.
- **Bella's crown:** her missing crown reappeared after the first scene. Looks such as the missing crown now carry through the whole episode.
- **End screen:** the Home button stretched to the full screen height because of a style-name clash.
- **Phone layout:** the stage was too tall in portrait, so the sides of every scene were cut off. The stage is now kept nearly square, with subtitles and choices below it.
- **Castle souvenirs:** souvenir shelves sat off-screen on narrow screens. The room was rearranged and fits portrait screens.
- **Splash screen:** the logo sat on top of the cat on the splash screen. Fixed.
- **Wording:** parent-area text assumed the child is a girl ("on her own"). It now uses neutral wording.
- **Privacy text:** it said "no third-party services" although fonts load from Google Fonts. The text now says so.

## Manual checks in the browser

| Area | What was done | Result |
|---|---|---|
| First-time setup | Name, PIN twice, level, avatar maker | Works |
| Splash and home | Start button unlocks sound; "Today's Adventure" and 9 tiles | Works on desktop and phone size |
| Player | "The Missing Crown" played by hand: counting taps, a wrong then right shape tap, a number choice, a story choice, the song and the end screen | Works; souvenir lands in the castle |
| Player, phone portrait | Song episode and "Missing Crown" at 375×812 | Works after the layout fix |
| Castle | Plant watering, wall paint, kitten tap, drawing pad save, drawing on wall | Works |
| PIN gate | Wrong PIN refused; right PIN opens | Works |
| Parent area | Overview, Learning, Settings, Studio and Data tabs | Shows real recorded data |
| Story Studio | Free builder story made, previewed (no records written) and approved | Works. Template stories are short, about 1–2 minutes. |


## Magical Playground (4 December 2026)

All of this was run with Playwright in headless Chromium on a cloud machine. Phones were simulated at 390×844 portrait and 844×390 landscape. Sound was muted and the games ran at up to 8× speed. **No real phone or tablet was used, and no voice or music was heard.**

| Check | How | Result |
|---|---|---|
| Every game and place loads at every level | Script opens all 40 entries and all 176 levels, records script errors and screenshots each one | 176 of 176 open with no errors (dress-up opens on a menu by design) |
| Played to the end card | Scripted taps and drags, including tap-then-tap instead of dragging, and deliberate wrong answers so hints and glows run | Every game reached its end card on at least one level; most on every level (details below) |
| Existing stories still work | `dev/autoplay.html` on all 26 episodes after the playground changes | 26 of 26 finish |
| Main paths in the real app | Home → Playground → game tile → level picker → game → home button; map → My Little Pets; Today's Magical Adventure; story sheet → "Play in the story world" | All work. The adventure shows 4 steps at the "standard" length. |
| Offline | Service worker on 127.0.0.1: 80 files cached, network cut, then home, playground and 8 games and places opened through the app | All open offline |
| Landscape phone | Screenshots of 8 games and places at 844×390 | Fixed (below), then all play areas visible |

**Played to the end card, by game:**
- Every level: color-sort, picture-word, daily-routine, magic-clock, bridge-ten, shape-match, rainbow-pattern, coin shop, supermarket, all science games, hidden objects, rhythm.
- Some levels: letter catcher (level 1), letter tracing (level 1), phonics bubbles, word train, rhyme frogs, spelling, sentence, story order (including a recap of a real episode), memory cards, butterfly count, unicorn adding, cupcake subtraction, comparing numbers, tens and ones.
- Free-play places (bakery, dress-up, pets, dollhouse, art studio, dance party) were played through every activity. Art studio drawings were saved, and pets, dollhouse and outfits were saved and reloaded.

**Bugs found and fixed during playground testing:**
- **Answers chose themselves:** in tap-to-answer questions, a helper shadowed the "wait for the child's tap" step, so some questions answered themselves at random. This affected the sentence game, the ocean explorer and number questions. Fixed in the shared game kit.
- **Animation setting crash:** passing an animation option to a picture replaced its animate function, so color-sort stopped after the first correct answer.
- **Characters blocking taps:** a host character standing in front of an object swallowed the child's tap. Characters now let taps through while the game waits for an answer.
- **Hidden play areas in landscape:** on landscape phones, the caption and tray covered the bottom of the play area, hiding the baskets, jigsaw pieces and tens-ones blocks. They now sit below the play area.
- **Story button missed its level:** "The Missing Crown" opened the hidden-objects level list instead of its castle level. Fixed, and the level cards now have their own pictures.
- **Coins blocking the counter:** in the coin shop, coins already on the counter blocked taps on it after about three coins.
- **Plate couldn't be handed over:** in the bakery, a child who taps instead of dragging couldn't hand over the plate. There is now a counter bell.
- **Builders' own fixes:** tiny tap targets were enlarged (picture-word, butterflies in the jar, gems), plus several layout fixes found in screenshots.
- **Castle path art:** the path in the shared castle background looked like a plain triangle. It is now a path with stepping stones.
- **Child's name in the source:** two place titles had the child's name in the code. They now use the name typed in on the device.

**Not tested for the playground:**
- **Real devices:** touch feel, small-finger accuracy, and performance on older phones.
- **Voices:** voice timing and Arabic help with a real Arabic voice. The Arabic lines are short summaries and have not been checked by a native speaker.
- **Sound-based levels:** listening levels such as animal sounds and sound boxes were only run muted. Sound boxes also shows the vibrations, but the animal-sound levels need sound.
- **Daily limit:** the daily time limit and the break offers during long free play were checked in code and in short runs, not over a full day.
- **Educational review:** no teacher has reviewed the games or the skill mapping.

## My Videos (26 December 2026)

Tested in headless Chromium at 390×844, the same way as the playground. **No real phone, and no real YouTube API key**, so Google's API replies were simulated.

| Check | How | Result |
|---|---|---|
| Link parsing | 12 link shapes: @handle, /channel/, /user/, /c/, youtu.be, watch?v=, shorts, playlist, bare @handle, a non-YouTube link, plain text | All recognized correctly; the last two are rejected |
| Picking | Simulated channel with 8 videos: good 10-min video, good 4-min video, a Short, a 2-hour video, a scary title, a non-embeddable video, a live stream, a not-made-for-kids video | Only the 2 good ones suggested; each other one shows its reason |
| Approval | "Approve all suggested", then the home screen | "My Videos" tile appears only after approval; shelf shows only approved videos |
| Real YouTube player | Real embed of a public video (Big Buck Bunny) | Loads from youtube-nocookie.com. Waits for a tap, with no autoplay. A tap in the middle starts it (played to 0:05 in one run; in later runs the stream only buffered, because video streaming from this cloud machine is slow). A tap on the title area doesn't open YouTube. |
| End, watch log, daily limit | Stand-in player running a 30-second video | End card shows at second 29, with YouTube paused, so no suggestions. One viewing is logged. With a 1-minute limit the video stops mid-way and the rest screen shows. |
| Grown-ups overview | Two logged viewings | "YouTube videos (approved by you): 2 watched, 1 to the end, 10 min" |

**Bugs found and fixed:**
- **Start refused:** starting a video from the app's own button was refused, because browsers need the tap inside the YouTube player. A tap on the middle of the picture now goes to YouTube's own play button, and the edges stay blocked.
- **Daily limit missed long videos:** it didn't stop a video mid-way, because time was only saved at the end. It is now saved while the video plays.
- **Unprotected while buffering:** the tap-shield wasn't on while a video was buffering. It now is.

**Not tested:** a real API key against real channels; real iPhone and Android behaviour, where iOS Safari is the strictest about tap-to-play; a full real video played to its natural end.


- **Real devices:** iPhone Safari, Android Chrome and tablets, including touch feel, "Add to Home Screen" install and the home-screen icon.
- **Real voices:** all automated runs were muted. Speech was heard only briefly in the desktop browser. Voice quality and which voice each phone picks will vary.
- **Offline mode:** the service worker is turned off on `localhost` during development and has not been exercised on a live HTTPS site.
- **Claude Story Studio path:** this needs a paid API key. The code follows Anthropic's documented SDK usage but has not made a real call.
- **Export and import files:** the buttons were not clicked, because they download a file.
- **Daily time limit and rest screen:** reviewed in code only.
- **Audio-only mode, Arabic help line, reduced-motion setting:** not checked by hand for each episode.
- **Educational validity:** no teacher or curriculum specialist has reviewed the content or the standard mapping.

## Checklist for real devices

1. Open the live URL on the phone. Add it to the home screen, then launch it from the icon.
2. Complete setup and play one full story with sound on. Check the voices, the music volume and that the subtitles stay readable.
3. Put the phone in airplane mode, reopen the app, and play a story offline.
4. Try both portrait and landscape.
4a. Open the Magical Playground. Play one level of three different games with a finger, using both dragging and tap-then-tap, and listen to the instructions and the ear (repeat) button.
4b. Turn on Arabic help in Settings and check the ع button on a phone that has an Arabic voice.
5. Turn on "Calm motion" and audio-only mode, then play a bedtime story with the screen off.
6. In the parent area, export the data, then import it on a second device.
