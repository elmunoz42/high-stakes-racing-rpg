# Story verification 2026-12-15

Level: demo | Scope: spec:2026-11-18-1200-look-map-and-gamepad, plus a regression run of every story | App: mock servers on ports 5273/8887 | Browser: Playwright in installed Google Chrome (PW_CHANNEL=chrome)

All 23 story tests passed. Unit suite: 158 tests passing (`npm run check`).

| Story | AC | Browser | Unit | Test | Result |
|---|---|---|---|---|---|
| US-019 | AC1, AC2 | pass | | tests/e2e/stories/US-019.spec.ts | pass |
| US-019 | AC3 | pass | | tests/e2e/stories/US-019.spec.ts | pass |
| US-018 | AC1, AC2, AC3, AC5 | pass | | tests/e2e/stories/US-018.spec.ts | pass |
| US-018 | AC4 (unit) | | pass | src/game/padmap.test.ts | pass |
| US-012 | AC1, AC2, AC6 | pass | | tests/e2e/stories/US-012.spec.ts, US-012-unlock.spec.ts | pass |
| US-012 | AC7, AC8 (unit) | | pass | src/rpg/actions.test.ts | pass |
| US-001 to US-017 | all browser ACs | pass | pass | tests/e2e/stories/ | pass (regression) |

## Notes

- US-019 is new: it records the title screen, the 768×432 drawing size and
  the angled turning frames, which shipped on owner request without a story.
  The race test hook gained `carFrame` (0 straight, ±1 turning, ±2 full lock)
  so AC3 can be checked; screenshot screenshots/US-019-AC3.png shows the car
  turned right.
- US-018 was tested with a scripted controller standing in for
  `navigator.getGamepads`, not real hardware.
