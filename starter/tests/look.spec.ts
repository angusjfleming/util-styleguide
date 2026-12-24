import { expect, test } from '@playwright/test';
import axe from 'axe-core';

for (const theme of ['light', 'dark']) {
  test(`every page fits and is readable in the ${theme} theme`, async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Theme').selectOption(theme);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 720 });
      for (const name of ['Settings', 'Command']) {
        await page.getByRole('navigation').getByRole('button', { name }).click();
        const problems = await page.evaluate(`(() => { ${axe.source}; return axe.run().then((r) => r.violations.map((v) => v.id)); })()`);
        expect(problems).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
  });
}

test('the theme is remembered', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Theme').selectOption('dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
