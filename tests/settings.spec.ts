import { test, expect } from '@playwright/test';

test('display preferences persist across routes and reloads, and reset preserves progress', async ({ page }) => {
  await page.goto('/#/settings');
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await page.getByLabel('Background color').fill('#dce9f5');
  await page.getByLabel('Font color').fill('#182e48');
  await page.getByLabel('Font style').selectOption('serif');
  await page.getByLabel('Reduce animations').check();
  await page.getByLabel('Website brightness').fill('80');
  await page.getByLabel('Text size').fill('125');
  await page.evaluate(() => localStorage.setItem('geometry-lab-progress', '{"test":"keep"}'));
  await page.reload();
  await expect(page.getByLabel('Website brightness')).toHaveValue('80');
  await expect(page.getByLabel('Text size')).toHaveValue('125');
  await expect(page.getByLabel('Font style')).toHaveValue('serif');
  await expect(page.getByLabel('Reduce animations')).toBeChecked();
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(220, 233, 245)');
  await page.getByRole('link', { name: 'Practice', exact: true }).click();
  await expect(page.locator('html')).toHaveCSS('color', 'rgb(24, 46, 72)');
  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Reset display settings' }).click();
  await expect(page.getByLabel('Website brightness')).toHaveValue('100');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(250, 251, 247)');
  expect(await page.evaluate(() => localStorage.getItem('geometry-lab-progress'))).toBe('{"test":"keep"}');
});

test('settings fit a phone screen with large text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/settings');
  await page.getByLabel('Text size').fill('130');
  await expect(page.getByRole('button', { name: 'Reset display settings' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
