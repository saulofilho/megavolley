# MEGAVOLLEY

![The title on a lit board over a hall, with a spiker and a blocker at the net](media/card.jpg)

An ode to [Super Volleyball](https://en.wikipedia.org/wiki/Super_Volleyball), the
Video System arcade game of 1989 that came to the Mega Drive in 1991. Six a side,
seen flat from the side, in the browser.

![A rally: serve, dig, set, spike, a dive and the point](media/play.gif)

## The game

Dig, set, spike. The ball is on a real curve all the time, so a spike hit too low
goes into the net because it is too low.

- **Quick match**: any two of eight clubs, three levels, from one set to 15 up to the
  best of five to 25.
- **The tour**: seven halls, from the weakest club to the strongest. It is saved
  between visits.
- **Two players** on one keyboard, or with gamepads.
- **Three serves**: float, jump and underhand. The float bends, and you can lean on it.
- **Five plays**: open, quick, high ball, back row, and the setter's dump.
- **Four hits**: deep, steep, over the block, and the tip.
- Rotation, blocks, balls off the hands, balls off the tape, dives, and the numbers of
  every player at the end.

A steep ball beats the diggers, a block beats a steep ball, a tip beats a block, and a
defence that came in beats the tip.

The original has national teams and substitutions. None of that is here.

## Keys

| Key | What it does |
| --- | --- |
| Left, right, or A D | Get under the ball. Before their hit: move the defence |
| X, Space or K | Serve (hold), dig, jump, hit, block |
| Z or J | Tip |
| Up, down | Before serving: change the serve. When hitting: over the block, or steep |
| Any direction while the ball goes to the setter | Forward quick, up high, back for the back row, down for a dump |
| P, N | Pause, sound |

Two players on one keyboard:

| | Left | Right |
| --- | --- | --- |
| Move | W A S D | Arrows |
| Hit, touch | F G | `,` `.` |

Gamepad: A to hit, X or B to touch. A phone gets two buttons, and you drag to move.

On Rookie the spiker jumps by himself. On Rookie and Pro there are marks where the ball
will come down and where to hit it. On Legend there are none.

## Install it

MEGAVOLLEY is an app: install it from the browser menu ("Install", or "Add to Home Screen" on a phone) and it opens in its own window, also without internet. `sw.js` lists the files it keeps; it is generated, and needs a rebuild when a file is added, renamed or removed.

## Run it locally

No build and no dependencies, only a static server:

```bash
python3 -m http.server 9383
```

Then open http://localhost:9383.

## How it is made

No image files in the game. Every player is about a hundred small solids, posed and
drawn straight into pixels the first time a posture is needed, with four flat tones and
an ink line. The ball goes long when it is hit hard, like the one in the original.

| File | What it holds |
| --- | --- |
| `src/sim.js` | the rules, the ball and the computer's players. No picture, no sound, no clock |
| `src/teams.js` | the clubs and who plays for them |
| `src/body.js` | the pixel sculptor and the postures |
| `src/stage.js` | the hall, the crowd, the net, the score |
| `src/audio.js` | leather, whistle, crowd and the tune |
| `src/main.js` | menus, controls and time |

## Tests

```bash
npm test
```

It reads the rules from matches the computer plays against itself (three touches, nobody
twice, rotation, only the front row blocks), checks how points are won, and puts a clumsy
and a steady automatic player at each level. The clumsy one wins most matches on Rookie
and none on Legend. The steady one wins about a quarter there.

## Names and marks

A tribute, not a recreation: the code, pictures, clubs, sounds and tune are original, and
it is not affiliated with Video System or its successors. The clubs are the ones of BIG
SNEAKERS. The fonts, PRECINCT and MARQUEE, come from COLD CASE under the SIL Open Font
License (`fonts/OFL.txt`).
