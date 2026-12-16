---
id: US-019
title: See the game in its own look
status: verified
priority: should
source: spec:2026-11-18-1200-look-map-and-gamepad
tags: [art, title, race]
sets: [demo, production]
verify: [browser]
tests:
  e2e: [tests/e2e/stories/US-019.spec.ts]
verified_level: demo
last_verified: 2026-12-15
---

As a player, I want the game to open on its own title and look like a polished arcade game, a step above 16-bit but still retro, so that it feels like a real game and not a prototype.

## Acceptance criteria

- AC1: Given I open the game, then the title screen names it "High Stakes - Racing RPG" and offers New career.
- AC2: Given any screen, then the Phaser layer draws at 768×432, twice the pixel density of the 384×216 layout, so art and text are finer while the layout stays the same.
- AC3: Given a race is running, when I steer hard, then my car is drawn turned at an angle in that direction; when I let go it is drawn straight again.
- AC4: Given a WebGL 2 browser, the title showroom, town street, garage and race draw in a 1280×720 perspective view. Entering the garage keeps Teo available and finishing the race clears the 3D view for results.

## Test data

- Fixture: fresh-career.json
- Seed: ?seed=42

## Notes

- Handbrake tyre smoke is covered by US-010 AC1.
- All art is generated in code (src/game/art/ and src/game/three/). Nothing is taken from existing games.
