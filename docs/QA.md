# QA report

This report covers what was actually tested and how, as of 3 December 2026.

**Short version:** everything below was tested in a desktop browser (Chromium, inside the Claude desktop app), including a simulated 375×812 phone screen. Nothing was tested on a real iPhone, Android phone or tablet. Real-device testing is still to do; there is a checklist at the end.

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

## Not tested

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
5. Turn on "Calm motion" and audio-only mode, then play a bedtime story with the screen off.
6. In the parent area, export the data, then import it on a second device.
