import { SAVE_KEY } from '../../../src/save/store.ts';
import { expect, test } from '../fixtures.ts';

test('US-020: guests can drive, replay and leave without creating a save @US-020 @demo', async ({
  page,
  game,
}) => {
  await game.boot();
  const quick = page.getByRole('button', { name: 'Quick Race' });
  await expect(quick).toBeFocused();
  await game.shot('US-020-title');
  await quick.click();
  await expect(page.getByLabel('Lap')).toHaveText('Lap 1/3');
  await expect(page.getByRole('status')).toHaveText(/^[123]$/);
  expect(await game.race()).toMatchObject({
    trackId: 'harbour-loop',
    cars: 6,
    nitroShots: 0,
    duel: false,
  });
  await game.shot('US-020-AC1');
  await page.keyboard.down('ArrowUp');
  await expect(page.getByLabel('Speed')).not.toHaveText('0 km/h');
  await page.keyboard.up('ArrowUp');
  await game.fastForward(1);
  const results = page.getByRole('dialog', { name: 'Race results' });
  await expect(results).toContainText('Harbour Loop, 3 laps. Your time');
  await expect(results.getByRole('row', { name: /You/ })).toContainText('MX-5 Miata');
  await expect(results.getByRole('row')).toHaveCount(7);
  await expect(results.getByLabel('Earnings')).toHaveCount(0);
  await expect(page.getByTestId('unlock-notice')).toHaveCount(0);
  await game.shot('US-020-AC2');
  await page.getByRole('button', { name: 'Race again' }).click();
  await expect(page.getByLabel('Lap')).toHaveText('Lap 1/3');
  expect(await game.race()).toMatchObject({ trackId: 'harbour-loop', started: false });
  await game.fastForward(4);
  await page.getByRole('button', { name: 'Main menu' }).click();
  await expect(quick).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
  expect(await game.state()).toBeNull();
  expect(await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY)).toBeNull();
});

test('US-020: guests leave an existing career and its next race intact @US-020 @demo', async ({
  page,
  game,
}) => {
  await game.start('rich-at-dustbowl', 'Title');
  const saved = () => page.evaluate((key) => localStorage.getItem(key), SAVE_KEY);
  const before = await saved();
  expect(before).toBeTruthy();
  await page.getByRole('button', { name: 'Quick Race' }).click();
  await expect(page.getByTestId('race-hud')).toBeVisible();
  expect(await game.race()).toMatchObject({ trackId: 'harbour-loop', nitroShots: 0 });
  await game.fastForward(1);
  await page.getByRole('button', { name: 'Main menu' }).click();
  expect(await saved()).toBe(before);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByTestId('place')).toHaveText('Dustbowl');
  await game.shot('US-020-AC3');
  await game.goto('Race');
  await expect(page.getByTestId('race-hud')).toBeVisible();
  expect(await game.race()).toMatchObject({ trackId: 'dustbowl-flats' });
  await game.fastForward(2);
  await expect(page.getByTestId('prize')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back to town' })).toBeVisible();
});
