# 3D arcade branch verification

Demo level in Chrome at 1280×720 with the mock provider, 15 December 2026.

## Results

| Story | Browser checks | Unit checks | Committed Playwright tests | Result |
|---|---|---|---|---|
| US-001 Start a career and pick a starter car | AC1, AC2 | AC3 | US-001.spec.ts | Pass |
| US-002 Walk the town and enter buildings | AC1, AC2, AC3 | — | US-002.spec.ts | Pass |
| US-003 Talk to a character in free text | AC1, AC2, AC3, AC4 | AC5 | US-003.spec.ts | Pass |
| US-004 Buy a real part from the parts seller | AC1, AC2, AC3 | AC4, AC5 | US-004.spec.ts | Pass |
| US-005 Have the mechanic install a part | AC1, AC2 | AC3 | US-005.spec.ts | Pass |
| US-006 Negotiate a sponsorship deal | AC1, AC2 | AC3 | US-006.spec.ts | Pass |
| US-007 Race against AI rivals | AC1, AC2, AC3, AC6 | AC4, AC5 | US-007-ground.spec.ts, US-007.spec.ts | Pass |
| US-008 Collect prize money and sponsor payout | AC1, AC2, AC3 | AC4 | US-008.spec.ts | Pass |
| US-009 Save and resume a career | AC1 | AC2 | US-009.spec.ts | Pass |
| US-010 Feel the car's limits | AC1 | AC2, AC3, AC4, AC5, AC6 | US-010.spec.ts | Pass |
| US-011 Read the race from the HUD | AC1, AC2 | — | US-011.spec.ts | Pass |
| US-012 Travel to a new race location | AC1, AC2, AC3, AC6 | AC4, AC5, AC7, AC8 | US-012-unlock.spec.ts, US-012.spec.ts | Pass |
| US-013 Trade up to a faster car | AC1, AC2 | AC3, AC4 | US-013.spec.ts | Pass |
| US-014 Buy and use nitrous | AC1, AC2, AC3 | AC4 | US-014.spec.ts | Pass |
| US-015 Meet the racers at the bar | AC1, AC2 | AC3, AC4 | US-015.spec.ts | Pass |
| US-016 Race a rival one on one at night for money | AC1, AC2, AC3 | AC4, AC5 | US-016.spec.ts | Pass |
| US-017 Hear the racers during a race | AC1 | AC2, AC3 | US-017.spec.ts | Pass |
| US-018 Play with a gamepad | AC1, AC2, AC3, AC5 | AC4 | US-018.spec.ts | Pass |
| US-019 See the game in its own look | AC1, AC2, AC3, AC4 | — | US-019.spec.ts | Pass |

## Visual review

Compared the original title, street and grid with the new renderer. Inspected all six circuits in Chrome, including the waterfront, docks, hills, city and night duel. Walked the town, entered the garage and checked the room view, dialogue, race and results transitions. The classic projection test runs under `?graphics=classic`. The WebGL road check samples 65 moving frames past the start stripe. The first attempt included the chequered line, which can fill the entire sampled row. Both renderer checks passed on rerun.

The course geometry tests check the width, elevation, yaw and lap seam of every circuit. Browser screenshots are local in the adjacent `screenshots/` folder. No production-only stories or edge criteria were skipped.

## Performance sample

Headless Chrome at 1280×720, seed 42, six cars. Counted Phaser post-render
events over the first five seconds of driving on autopilot at each location.
These are short local samples. They do not measure complete laps, slower
devices or sustained performance under thermal load.

| Location | Frames per second | 95th percentile frame time |
|---|---:|---:|
| Harbour District | 60.1 | 17.0 ms |
| Pinewood | 60.0 | 17.0 ms |
| Dustbowl | 60.0 | 17.1 ms |
| Neon City | 60.1 | 18.2 ms |
| Glacier Ridge | 60.0 | 18.2 ms |
| Grand Autodrome | 60.0 | 18.0 ms |

The full suite passed 25 browser checks. Type checking, lint, 170 unit
tests and the production build passed. One race-balance test exceeded
five seconds during a concurrent Chrome run and passed in 3.4 seconds
when run separately with its original timeout.
