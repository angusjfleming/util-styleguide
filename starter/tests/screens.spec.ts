import { expect, test } from '@playwright/test';
import { findMisaligned, saveScreen } from 'util-styleguide/checks';

for (const [size, width] of [['wide', 1280], ['narrow', 390]] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`items in a bar line up on every screen, ${size} and ${theme}`, async ({ page }) => {
      const check = async (name: string) => {
        expect.soft(await findMisaligned(page), name).toEqual([]);
        await saveScreen(page, `${name}, ${size}, ${theme}`);
      };
      await page.setViewportSize({ width, height: 720 });
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/');
      await check('Settings');
      await page.getByRole('button', { name: 'Command' }).click();
      await check('Command');
      await page.getByRole('button', { name: 'About' }).click();
      await check('About');
    });
  }
}
