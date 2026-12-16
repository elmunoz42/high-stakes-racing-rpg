import { expect, test } from '../fixtures.ts';

interface Race {
  started: boolean;
  speedKmh: number;
  carFrame: number;
}

test.describe('US-019 See the game in its own look', () => {
  test('US-019: title names the game and the canvas draws at 2x @US-019 @demo', async ({
    page,
    game,
  }) => {
    await game.boot();

    // AC1: the title names the game and offers New career.
    await expect(page.getByRole('heading', { name: 'High Stakes - Racing RPG' })).toBeAttached();
    await expect(page.getByRole('button', { name: 'New career' })).toBeVisible();
    await game.shot('US-019-AC1');

    // AC2: drawn at 768x432.
    const size = await page
      .locator('#game canvas')
      .evaluate((c: HTMLCanvasElement) => [c.width, c.height]);
    expect(size).toEqual([768, 432]);
  });

  test('US-019: the car is drawn at an angle while steering hard @US-019 @demo', async ({
    page,
    game,
  }) => {
    await game.start('fresh-career', 'Race', undefined, '/?seed=42');
    await expect.poll(async () => (await game.race<Race>()).started, { timeout: 8000 }).toBe(true);
    await page.keyboard.down('ArrowUp');
    await expect
      .poll(async () => (await game.race<Race>()).speedKmh, { timeout: 15000 })
      .toBeGreaterThan(40);
    expect((await game.race<Race>()).carFrame).toBe(0);

    // AC3: steering hard right turns the car; letting go straightens it.
    await page.keyboard.down('ArrowRight');
    await expect.poll(async () => (await game.race<Race>()).carFrame).toBeGreaterThan(0);
    await game.shot('US-019-AC3');
    await page.keyboard.up('ArrowRight');
    await expect.poll(async () => (await game.race<Race>()).carFrame).toBe(0);
    await page.keyboard.up('ArrowUp');
  });
});
