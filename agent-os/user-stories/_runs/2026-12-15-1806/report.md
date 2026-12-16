# Quick Race verification

Demo level, 15 December 2026. Chrome at 1280×720 with the mock dialogue provider.

| Story | Check | Result |
|---|---|---|
| US-020 AC1 | Choose Quick Race, check the three-lap Harbour grid and accelerate after the countdown. | Pass |
| US-020 AC2 | Finish via the test hook, check order and time, replay, then return to the title. | Pass |
| US-020 AC3 | Check no new save exists, compare an existing save byte for byte, resume Dustbowl and collect a normal race prize. | Pass |

The two guest paths are covered by `tests/e2e/stories/US-020.spec.ts`.
Type checking, lint, all 170 unit tests and the production build passed.
No edge criteria or production-only stories were skipped in scope.
All 11 focused browser tests passed, covering US-001, US-008, US-009, US-016 and US-018 through US-020.
