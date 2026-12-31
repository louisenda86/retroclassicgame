# NIGHT DROP

![The title screen: NIGHT DROP in big pixel letters, a wall of cassettes, and the question "You came back?"](pictures/title.jpg)

Ten tapes come back through a closed video shop's slot after hours. You are SPOOL, a cassette that grew legs. The spilled tape is your health.

## Play

Download this folder and open `index.html` in a browser. It needs no internet.

`dist/night-drop-one-file.html` is the same game in a single file, easy to send to a friend.

**New here? Press H.** (L1 on a PS5 controller, LB on an Xbox one.) That opens the manual, HOW TO PLAY. It is inside the game and shows the buttons of whatever you are holding.

## The ten tapes

![One room from each tape: Fish Tank, Back Garden, Moving Day, Night Shift, Holiday, Directions To Yours, Day At The Sea, Power Cut, Do Not Watch, Blank](pictures/tapes.jpg)

Every tape has its own rule, map, creatures and boss. There are 10 characters, 20 weapons and 20 powers to find.

## What to press

| | PS5 | Xbox | Mouse + keys | Only keys | Touch |
|---|---|---|---|---|---|
| Walk | left stick or arrows | left stick or cross | W A S D or arrows | arrows | left thumb, anywhere |
| Aim | right stick | right stick | point | | |
| Jump | ✕ or L2 | A or LT | space | Z | the big reel |
| Hit | □ or R2 | X or RT | left click | X | the left reel |
| Your power | △ or R1 | Y or RB | right click or Q | C | the top reel |
| Special | ○ or L1 | B or LB | E or the wheel button | V | the small reel |
| Map | touch pad or CREATE | VIEW | Tab or M | M | the chequers |
| Pause | OPTIONS | MENU | Esc or P | Esc or P | the two bars |
| Manual | L1 in the menus | LB in the menus | H | H | HOW TO PLAY |
| Yes / back in the menus | ✕ / ○ | A / B | click / right click | Z / X | touch the answer |
| Full screen | | | F | F | |

Both hands on the letters works too: W A S D to walk, J jump, K hit, L power, Shift special.

Hold the hit button for PARASOL, THE KITE and TORCH.

## Controllers

- **PS5, PS4, Xbox, Switch Pro and more than a thousand others** work when you press any button on them.
- **By cable:** plug it in.
- **PS5 by Bluetooth:** with the controller off, hold CREATE and the PS button until the light blinks fast. Then pair it in your computer's Bluetooth settings.
- **Xbox by Bluetooth:** with the controller on, hold the small pair button on its top edge until the light blinks fast. Then pair it.
- **A controller the game has never seen:** it asks which button is which, once, and remembers.
- **No sound with a controller?** Firefox and Safari want one key press or click first.

## Change it

```bash
npm install
```

```bash
npm run build
```

That writes `index.html` and the folder `dist/`, where the game itself is. GitHub Pages can serve the page straight from `main`, top folder.

```bash
npm test
```

That tests the rules, the controllers, the aiming and the films in the manual, without a browser. `npm run test:page` tests the real page and needs Playwright.

## Where things are

| | |
|---|---|
| `src/game/book.js` | every word of the manual |
| `src/game/manual.js`, `manual.css` | how the manual looks and works |
| `src/game/lessons.js`, `people.js`, `uses.js`, `shows.js` | the little films on its television. They are the real game, playing itself |
| `src/game/input.js`, `pads.js`, `padlist.js` | keys, mouse, touch, and 1,016 controllers |
| `src/game/levels/l01.js` ... `l10.js` | one tape each: its rule, rooms, creatures and boss |
| `src/game/map.js`, `mazes.js` | the ten maps, drawn as letters, and how their rooms connect |
| `src/game/gear.js`, `powers.js`, `hero.js` | what the 20 weapons, 20 powers and 10 characters do |
| `src/arms.js`, `faults.js`, `cast.js` | how they look and what they are called |
| `src/worlds/` | the painting of each world |
| `src/menus/`, `src/game/menus.js` | the wall, the voice, the two answers |
| `src/game/screen.js` | the picture tube (all the WebGL) |
| `src/game/pace.js` | aims at 60 pictures a second by giving up sharpness before pictures |
| `src/sound/` | the band: 21 songs and 125 sounds, all made by code |
| `tools/` | test players, measuring tools, picture takers |
| `boards.html`, `src/boards.js` | the still boards the game was planned with. `node tools/render.mjs 01` paints one |

The game itself draws 384 x 216 pixels at 60 steps a second in plain JavaScript. three.js turns that into light, tape and glass at up to 1920 x 1080.

After changing a weapon, a power, a creature or a character, run `node tools/lessons.mjs`. It tells you if a film in the manual no longer shows what its words say.

## Made with

Their licences are in [THIRD-PARTY.txt](THIRD-PARTY.txt).

- [three.js](https://threejs.org), MIT licence.
- [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) by the Braille Institute, for the small words in the manual. SIL Open Font License.
- [SDL_GameControllerDB](https://github.com/mdqinc/SDL_GameControllerDB), for which button is which on a controller the browser does not know. zlib licence.
