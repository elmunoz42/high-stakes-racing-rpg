# High Stakes - Racing RPG

A browser game in two equal halves:

- **The race:** 3D street-car racing against five AI rivals across six
  circuits, plus one-on-one night duels.
- **The paddock:** side-scrolling 3D streets where your coach, your
  mechanic, the parts counter and a sponsor rep are characters driven by
  OpenAI GPT-6 Luna. You can haggle, get parts fitted, negotiate deals and
  get coached. What they say can change your career, but every change is
  validated by the game.

Real cars, real parts, real prices: six cars and eighteen aftermarket parts
carry a source link and the date the price was checked. Six race locations
open up as you finish on the podium, and every one has a bar where you can
talk to the other racers and challenge them to a night race for money.

## Quick Race

Choose **Quick Race** on the title screen to drive a stock Mazda MX-5 Miata
against five rivals for three laps of Harbour Loop. **Race again** puts the
next driver on the grid. **Main menu** returns to the title. Quick races
never create or change a career save.

## Run it

Requires Node 22.

```bash
npm install
```

With the real characters (needs an OpenAI API key in `.env`; a ChatGPT
subscription does not include API access):

```bash
cp .env.example .env   # then set OPENAI_API_KEY
npm run dev
```

With scripted characters (free, offline, what the tests use):

```bash
npm run dev:mock
```

Open http://localhost:5173. The API runs on port 8787 and Vite proxies
`/api` to it. Your career saves automatically in the browser.

## Graphics

WebGL 2 enables the 1280×720 chase camera, animated showroom and 3D paddock.
The walker, cast, portraits and signs retain their original illustrated style.
The classic renderer loads automatically when WebGL 2 is unavailable. To
compare both views with the same browser save, open `/?graphics=classic`
on the same origin. Both renderers use the same fixed-step simulation.

## Controls

| Where | Keys |
|---|---|
| Town and interiors | ← → or A D to walk, E (or Enter, Space, ↑) to interact, Esc to leave a building |
| Conversations | Type and press Enter, or click a suggested line. Esc to leave |
| Race | ↑ or W accelerate, ↓ or S brake, ← → or A D steer, Space handbrake (slides the car), N or Shift nitrous |

### Gamepad

An Xbox controller on Windows, or any controller your browser recognises on
Mac or Windows (PlayStation, Switch Pro, most USB and Bluetooth pads), works
through the browser's Gamepad API. Connect it and press any button; the
on-screen hints switch to controller buttons.

| Where | Controller |
|---|---|
| Menus, shops, conversations | D-pad or left stick to move between buttons, A to press, B to back out |
| Town and interiors | Left stick or D-pad to walk, A to interact, B to leave a building |
| World map | Left and right to choose a place, A to travel, B back to town |
| Race | Left stick (analog) or D-pad to steer, RT (analog) or A gas, LT (analog) or X brake, B handbrake, Y or RB nitrous |

Typing in a conversation still needs the keyboard; the suggested lines work
from the controller.

## Develop

```bash
npm run check          # typecheck, lint, unit tests
npm run test:e2e       # Playwright story tests (own mock servers on ports 5273/8887)
npx tsx scripts/talk.ts dee-dee-varga "Can you do me a better price?"   # talk to a character from the terminal
```

Where things live:

- `src/race/`: pure race engine (track, physics, AI, projection). No Phaser.
- `src/rpg/`: pure rules (actions reducer, economy, car stats).
- `src/data/`: cars, parts, characters, locations, rivals, with Zod schemas.
- `src/game/`: Phaser scenes. `src/ui/`: the HTML overlay.
- `server/`: Hono API, prompt builder, action validator, OpenAI and mock providers.
- `agent-os/`: product docs, standards, specs and user stories
  ([agent-os](https://github.com/elmunoz42/agent-os) harness).

Model settings live in `.env`: `NPC_MODEL` (default `gpt-6-luna`) and
`NPC_REASONING_EFFORT` (default `low`).
