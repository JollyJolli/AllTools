import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import JSZip from 'jszip';
async function confirmRun(page: Page) {
  const alpha = page.getByRole('checkbox', { name: /I agree to replace transparency/ });
  if (await alpha.count()) await alpha.check();
  await page.getByRole('button', { name: /Remove supported metadata/ }).click();
}
test('public routes, ads, and tool workspace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /free tools/i })).toBeVisible();
  const firstAds = await page
    .locator('.ad[data-ad-id]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-ad-id')).sort());
  expect(new Set(firstAds).size).toBe(3);
  await page.screenshot({ path: 'test-results/home.png', fullPage: true });
  await page
    .getByRole('button', { name: /fictional advertisement/i })
    .first()
    .click();
  await expect(page.getByRole('dialog')).toContainText('You have successfully generated $0.00');
  await page.screenshot({ path: 'test-results/ad-dialog.png', fullPage: true });
  await page.getByRole('button', { name: 'Understandable, have a nice day.' }).click();
  await page.getByRole('link', { name: 'About' }).click();
  const nextAds = await page
    .locator('.ad[data-ad-id]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-ad-id')).sort());
  expect(nextAds).not.toEqual(firstAds);
  await page.screenshot({ path: 'test-results/about.png', fullPage: true });
  await page.goto('/privacy');
  await page.screenshot({ path: 'test-results/privacy.png', fullPage: true });
  await page.goto('/missing');
  await page.screenshot({ path: 'test-results/404.png', fullPage: true });
  await page.goto('/image/convert');
  await expect(page.locator('.ad')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /converter/i })).toHaveCount(0);
  await page.screenshot({ path: 'test-results/converter-empty.png', fullPage: true });
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==',
    'base64',
  );
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'sample.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('sample.png')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zoom in' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zoom out' })).toBeVisible();
  await page.screenshot({ path: 'test-results/converter-filled.png', fullPage: true });
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Metadata choice');
  await page.screenshot({ path: 'test-results/metadata.png', fullPage: true });
  await confirmRun(page);
  await expect(page.getByText(/Processing finished/)).toBeVisible();
  await page.screenshot({ path: 'test-results/converter-result.png', fullPage: true });
  await page.goto('/image/resize');
  await page.screenshot({ path: 'test-results/resizer-empty.png', fullPage: true });
});

test('real JPEG conversion, resize, exact download names and private state', async ({ page }) => {
  await page.goto('/image/convert');
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 2;
    const x = c.getContext('2d')!;
    x.fillStyle = 'red';
    x.fillRect(0, 0, 2, 2);
    x.fillStyle = 'blue';
    x.fillRect(2, 0, 2, 2);
    return c.toDataURL('image/png').split(',')[1];
  });
  const png = Buffer.from(data, 'base64');
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'colors.png', mimeType: 'image/png', buffer: png });
  await page.getByLabel('Output format').selectOption('jpeg');
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
  await confirmRun(page);
  await expect(page.getByText('Processing finished.')).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: /Download selected/ }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('colors_AllTools-converted.jpg');
  const bytes = await readFile(await download.path());
  expect([...bytes.subarray(0, 3)]).toEqual([255, 216, 255]);
  const stored = await page.evaluate(() =>
    Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]),
  );
  expect(JSON.stringify(stored)).not.toContain('colors.png');
  await page.getByRole('button', { name: /Send to Resizer/ }).click();
  await page.getByRole('button', { name: 'Keep previous workspace' }).click();
  await expect(page.getByText('colors.jpg')).toBeVisible();
  await page.getByLabel('Size method').selectOption('percent');
  await page.getByRole('spinbutton', { name: 'Percentage' }).fill('50');
  await page.screenshot({ path: 'test-results/resizer-filled.png', fullPage: true });
  await page.getByRole('button', { name: 'Resize', exact: true }).click();
  await confirmRun(page);
  await expect(page.locator('.resultstats')).toContainText('2×1');
  await page.screenshot({ path: 'test-results/resizer-result.png', fullPage: true });
  const pending2 = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download all' }).click();
  expect((await pending2).suggestedFilename()).toBe('colors_AllTools-resized.jpg');
});

test('light appearance ignores dark OS preference and old theme preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('alltools-theme', 'dark'));
  await page.goto('/');
  await expect(page.getByLabel('Theme')).toHaveCount(0);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
    'light',
  );
  expect(await page.evaluate(() => localStorage.getItem('alltools-theme'))).toBeNull();
  await page.goto('/image/convert');
  await expect(page.locator('.ad')).toHaveCount(0);
  expect(await page.locator('body').evaluate((node) => getComputedStyle(node).color)).toBe(
    'rgb(17, 17, 17)',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/home-narrow.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('ads randomize on refresh without duplicate slots', async ({ page }) => {
  await page.goto('/');
  const ids = () =>
    page
      .locator('.ad[data-ad-id]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-ad-id')).sort());
  const first = await ids();
  expect(first).toHaveLength(3);
  expect(new Set(first).size).toBe(3);
  await page.reload();
  const second = await ids();
  expect(second).not.toEqual(first);
  expect(new Set(second).size).toBe(3);
});

test('loading screen appears during actual module load and then dismisses', async ({ page }) => {
  await page.route('**/src/main.tsx', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.getByRole('status', { name: 'Loading AllTools' })).toBeVisible();
  await page.screenshot({ path: 'test-results/loading.png', fullPage: true });
  await expect(page.getByRole('heading', { name: /free tools/i })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Loading AllTools' })).toHaveCount(0);
});

test('batch ZIP uses safe collision names and processing makes no file requests', async ({
  page,
  browserName,
}) => {
  await page.goto('/image/convert');
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==',
    'base64',
  );
  await page.locator('input[type=file]').setInputFiles([
    { name: 'photo.png', mimeType: 'image/png', buffer: png },
    { name: 'photo.png', mimeType: 'image/png', buffer: png },
  ]);
  await page.getByLabel('Output format').selectOption('jpeg');
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
  await confirmRun(page);
  await expect(page.getByText('Processing finished.')).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download selected' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('AllTools-Formen.zip');
  const zip = await JSZip.loadAsync(await readFile(await download.path()));
  expect(Object.keys(zip.files).sort()).toEqual(['photo (2).jpg', 'photo.jpg']);
  const first = new Uint8Array(await zip.file('photo.jpg')!.async('uint8array'));
  expect([...first.slice(0, 3)]).toEqual([255, 216, 255]);
  expect(requests.every((x) => !x.includes('photo'))).toBe(true);
  expect(requests.every((x) => new URL(x).origin === 'http://127.0.0.1:5173')).toBe(true);
  if (browserName === 'chromium') expect(requests.some((x) => x.includes('worker'))).toBe(true);
});

test('BMP and WebP output bytes match selected formats', async ({ page }) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg==',
    'base64',
  );
  for (const [format, magic] of [
    ['webp', [82, 73, 70, 70]],
    ['bmp', [66, 77]],
  ] as const) {
    await page.goto('/image/convert');
    await page
      .locator('input[type=file]')
      .setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: png });
    await page.getByLabel('Output format').selectOption(format);
    await page.getByRole('button', { name: 'Convert', exact: true }).click();
    await confirmRun(page);
    await expect(page.getByText('Processing finished.')).toBeVisible();
    if (format === 'webp') {
      const signature = await page
        .locator('.after img')
        .evaluate(async (img) => [
          ...new Uint8Array(await (await fetch((img as HTMLImageElement).src)).arrayBuffer()).slice(
            0,
            4,
          ),
        ]);
      expect(signature).toEqual(magic);
      continue;
    }
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download selected' }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(`pixel_AllTools-converted.${format}`);
    const bytes = await readFile(await download.path());
    expect([...bytes.subarray(0, magic.length)]).toEqual(magic);
  }
});

test('rejects hostile SVG and asks before replacing transparency', async ({ page }) => {
  await page.goto('/image/convert');
  await page.locator('input[type=file]').setInputFiles({
    name: 'hostile.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
  });
  await expect(page.getByRole('status')).toContainText('Unsupported or invalid image');
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 20;
    const x = c.getContext('2d')!;
    x.fillStyle = 'red';
    x.fillRect(0, 0, 2, 2);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('input[type=file]').setInputFiles({
    name: 'alpha.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data, 'base64'),
  });
  await expect(page.getByText('alpha yes')).toBeVisible();
  await page.getByLabel('Output format').selectOption('jpeg');
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
  await expect(page.getByLabel('Transparency background')).toBeVisible();
  await expect(page.getByRole('button', { name: /Remove supported metadata/ })).toBeDisabled();
  await page.getByLabel('Transparency background').fill('#00ff00');
  await page.getByLabel(/I agree to replace transparency/).check();
  await page.screenshot({ path: 'test-results/alpha-dialog.png', fullPage: true });
  await page.getByRole('button', { name: /Remove supported metadata/ }).click();
  await expect(page.getByText('Processing finished.')).toBeVisible();
  const rgb = await page.locator('.after img').evaluate(async (img) => {
    const i = new Image();
    i.src = (img as HTMLImageElement).src;
    await i.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 20;
    const x = c.getContext('2d')!;
    x.drawImage(i, 0, 0);
    return [...x.getImageData(19, 19, 1, 1).data].slice(0, 3);
  });
  expect(rgb[1]).toBeGreaterThan(100);
});
