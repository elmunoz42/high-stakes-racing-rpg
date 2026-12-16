# Tech Stack

Decisions confirmed with the owner on 2026-11-09:
originally pseudo-3D racing, local-only LLM hosting for now, demo testing level,
OpenAI GPT-6 Luna for character dialogue.

## Frontend (the game)

- **TypeScript** (strict) everywhere.
- **Vite** for dev server and build. Dev server on port **5173**.
- **Phaser** (latest stable major; confirm the current version at install time
  and pin it) for scenes, input, audio, asset loading, tilemaps and the
  side-scroller physics.
- **Three.js and WebGL 2** on the 3D branch. `src/game/three/` renders the
  showroom, street, interiors and races on a shared 1280×720 surface behind
  Phaser. The renderer reads the existing simulation and catalogue. Scene
  shutdown releases its geometry, textures and materials. Classic projection
  remains available via `?graphics=classic` or when WebGL 2 is unavailable.
- **Pixel art**, laid out in a 384x216 world but drawn on a 768x432 canvas
  with every camera zoomed 2x (`src/game/view.ts`). The target look is 90s
  arcade hardware (NeoGeo-class): retro, but finer than 16-bit. Cars, people,
  roadside scenery, buildings, rooms, signs and the title art are generated at
  2x (`canvasTexture(..., HI)`), as are the sky, clouds, mountains, skylines,
  town backdrops and the world map; the drawing helpers in `pixel.ts` round to
  that finer grid. Tile sprites scroll in texture pixels, so their positions
  are multiplied by HI; parallax strips move in whole device pixels. Shapes are shaded in tone ramps (warm highlights, cool
  shadows), rim-lit, and outlined in a dark tone of their own colour (`finish`).
  Classic race cars are a small 3D model projected with the race camera; people are
  drawn from angled shapes. `scripts/shots.ts` takes the same review shots
  every time for before/after comparisons.
  Placeholder art is acceptable until the art milestone; keep art swappable
  via an asset manifest.
- UI for dialogue, shop and garage: HTML/CSS overlay on top of the canvas
  (accessible text, easy text input for chat, testable with Playwright).

## Backend (dialogue proxy)

- **Node.js 22 + TypeScript**, a small **Hono** server (Express is acceptable if
  Hono causes friction). Port **8787**; Vite proxies `/api` to it in dev.
- **OpenAI** for character dialogue (owner decision, 2026-11-09): the official
  OpenAI TypeScript SDK, with streaming (SSE to the browser) and tool/function
  calling for game actions.
- **Model: GPT-6 Luna** for all character inference. The model ID comes from
  env (`NPC_MODEL`), never hardcoded in game logic. Before writing SDK code,
  read the current OpenAI API docs and confirm: the exact API model ID for
  GPT-6 Luna, which API surface to use for streaming plus tool calls, and how
  prompt caching works. Do not write any of these from memory.
- **Credentials: to confirm with the owner at Task 8.** The owner intends to
  use their OpenAI subscription. Check in the OpenAI docs whether that
  subscription can authorise API calls from a local server; if API usage needs
  a separate API key and billing, tell the owner before going further. Either
  way the credential is read from env.
- **Local only for now.** `OPENAI_API_KEY` lives in `.env` (gitignored;
  `.env.example` committed). The key never reaches the browser. Public hosting,
  auth and rate limiting are deferred to the release milestone.
- **Mock LLM provider** (`LLM_PROVIDER=mock`) returning scripted, deterministic
  replies and tool calls. All automated tests and the default `npm run dev:mock`
  use it, so tests cost nothing and never flake on model output.

## Data and persistence

- **Save game:** versioned JSON in `localStorage` (schema validated with Zod,
  with a migration function per version). No accounts, no database.
- **Catalogue:** cars, parts, characters, locations and tracks are static,
  typed data files under `src/data/` validated by Zod at build and test time.
  See the `data/real-world-catalogue` standard for sourcing rules.
- Server is stateless; conversation history and NPC memory summaries are held
  in the save and sent with each request.

## Testing and tooling

- **Vitest** for unit tests (race physics, economy, action validation, save
  migrations, catalogue validation).
- **Playwright** for story tests under `tests/e2e/stories/`, tagged `@US-###`
  and `@demo`, run against the mock LLM provider.
- **ESLint + Prettier**. `npm run check` runs typecheck, lint and unit tests.
- **agent-os 3.1-fork** for product docs, standards, specs and user stories.
  Testing level: **demo**.
- **git**, `main` branch, one branch per spec, conventional commit messages.

## Layout (target)

```
src/
  game/        Phaser boot, scenes (Title, Garage, Town, Dialogue, Race, Results)
  race/        pure race engine: track, projection, physics, AI (no Phaser imports)
  rpg/         pure RPG rules: economy, inventory, sponsorship, relationships
  dialogue/    client for /api/chat, action handling, memory summaries
  data/        cars, parts, characters, locations, tracks + Zod schemas
  save/        save schema, migrations, storage
  ui/          HTML overlay components
server/        Hono app, LLM providers (openai, mock), prompt builder, action validator
shared/        types shared by client and server (actions, persona, game snapshot)
tests/e2e/stories/
```
