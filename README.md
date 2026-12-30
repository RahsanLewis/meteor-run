# Meteor Run

A small 2D roguelike platformer prototype. A meteor is about to hit the planet, and you have 90 seconds to cross four rooms and reach the last spaceship.

Time is the main pressure. Every detour for experience, and every second spent in the shop, brings the meteor closer.

Built with Phaser 3, TypeScript and Vite.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
git clone https://github.com/RahsanLewis/meteor-run.git
cd meteor-run
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173. Press `Ctrl+C` in the terminal to stop.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the game and reloads when you edit code |
| `npm test` | Runs the automated tests |
| `npm run build` | Checks types and builds the game into `dist/` |
| `npm run preview` | Runs the built game |

## Controls

| Action | Keys |
| --- | --- |
| Move | Left / Right arrows, or A / D |
| Jump (hold to go higher) | Space, Up arrow or W |
| Open or close the shop | E |
| Buy an upgrade in the shop | Number keys, 1 to 5 |
| Start again after a run ends | R or Enter |

## Rules

- Rooms appear in a random order each run. You can't go back past the left edge of the screen or through an exit.
- Small green pickups are worth 5 experience, big gold ones 25, and clearing a room 10.
- The shop freezes the room but **not** the countdown. The countdown also keeps running if you switch browser tabs.
- The icon at the top right shows the next room's main hazard.
- A shield blocks one laser, rock or drone hit. Nothing saves you from lava or pits.
- Nothing carries over between runs.

## Change the numbers

Timer length, experience values, upgrade prices and movement are all in `src/config.ts`.

## Add a room

Add an entry to the `ROOMS` list in `src/data/rooms.ts`. It joins the shuffle automatically.

```ts
{
  id: 'my-room',
  name: 'My Room',
  width: 1500,
  mainHazard: 'drone',               // shown in the preview
  ground: [[0, 600], [720, 780]],    // [x, width]; the gap from 600 to 720 is a pit
  platforms: [[300, 350, 90]],       // [x, y, width]
  hazards: [{ kind: 'drone', from: [850, 438], to: [1100, 438], period: 3 }],
  smallXp: [[200, 430]],             // [x, y]
  bigXp: [[345, 315]],
},
```

- `x` starts at 0 on the room's left. The ground is at `y` 460, and **smaller `y` is higher**.
- A normal jump rises about 128 and crosses about 180. Keep platforms within 110 of each other vertically.
- Hazard kinds are `lava`, `laser`, `rock` and `drone`. Their settings are described in `src/core/hazards.ts`. Brand-new kinds need code there, in `src/scenes/LevelView.ts` and in `src/scenes/icons.ts`.
- Every room plays in every run, so a fifth room makes runs longer. Raise `COUNTDOWN_SECONDS` to match.
- Run `npm test`. It catches pits that are too wide and rooms without solid ends. It also checks that a typical run can't afford every upgrade, so adding experience may mean raising prices. The tests can't judge hazard timing, so play the room without buying anything.

## Add an upgrade

1. Add its price to `UPGRADE_PRICES` in `src/config.ts`.
2. Add an entry to the `UPGRADES` list in `src/data/upgrades.ts`. It appears in the shop on the next number key.

```ts
{
  id: 'drone-jammer',
  name: 'Drone Jammer',
  description: 'Drones can\'t hurt you.',
  price: UPGRADE_PRICES.droneJammer,
  effects: { immuneTo: ['drone'] },
},
```

Effects you can combine are `airJumps`, `speedMultiplier`, `hazardTimeScale`, `immuneTo` and `absorbsHit`. A new kind of effect also needs a line in `getStats` in `src/core/player.ts`.

## How the code is organised

- `src/config.ts`: numbers to tune
- `src/data/`: rooms and upgrades
- `src/core/`: game rules, input and player state, with no link to Phaser
- `src/scenes/`: Phaser drawing, physics and screens
- `tests/`: automated tests

Words used in the code are defined in [GLOSSARY.md](GLOSSARY.md).
