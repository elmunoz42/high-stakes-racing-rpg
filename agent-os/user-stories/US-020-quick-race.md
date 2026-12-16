---
id: US-020
title: Jump straight into a quick race
status: verified
priority: must
source: manual
tags: [title, race, save]
sets: [demo, production]
verify: [browser]
tests:
  e2e: [tests/e2e/stories/US-020.spec.ts]
  unit: []
verified_level: demo
last_verified: 2026-12-15
---

As a guest, I want to race straight from the title screen so I can try the game without starting or changing a career.

## Acceptance criteria

- AC1: With or without a saved career, selecting Quick Race goes directly to the three-lap Harbour Loop grid with a stock MX-5 and five rivals. After the countdown I can drive.
- AC2: Finishing shows the order and time without career payouts or unlocks. Race again starts the same race and Main menu returns to the title.
- AC3: Quick Race creates no save and leaves an existing career unchanged and playable.

## Test data

- Fresh browser and rich-at-dustbowl.json
