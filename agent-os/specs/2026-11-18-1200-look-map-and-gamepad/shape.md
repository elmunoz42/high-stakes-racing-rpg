# Look, World Map and Gamepad — Shape

Recorded after the fact. This work came as a run of direct requests from the
owner between 2026-11-10 and 2026-11-18, after the bars and duels spec closed.
It was built straight from those requests, so this folder records what shipped
and how it is verified rather than a plan written up front.

## Scope

- **Progression:** a podium tells you the next location is open and points to
  the Travel board; an overworld map (one island, a road between the six
  places, terraced terrain and labels) replaces the travel list.
- **Look:** a step above 16-bit, still retro.
  - Title screen for the game's name, "High Stakes - Racing RPG".
  - Race cars rendered from a small 3D model: wider and lower, with real
    angled frames when turning, and tyre smoke.
  - Painted race backdrops: cumulus clouds, lit mountain ranges, per-location
    skylines.
  - Angular, two-tone lit characters and split-lit portraits (an original
    take on the adventure-game look the owner asked for).
  - The whole game draws at 768×432 with 2× cameras over the same 384×216
    layout, and art is generated at 2× for finer pixels and crisper text.
- **Input:** gamepad support through the browser Gamepad API (Xbox on
  Windows, any recognised pad on Mac and Windows).
- **Fixes:** horizon bands caused by Phaser dropping corners of thin ground
  strips (`pathDetailThreshold: 0`).

## Out of scope

- Key rebinding, settings, sound (still M4).
- Typing to characters from a controller (suggested lines work).

## Stories

- US-012 extended with AC6 to AC8 (unlock notice, travel pointer, map states).
- US-018 Play with a gamepad.
- US-019 See the game in its own look.
