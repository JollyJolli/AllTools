import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFile } from 'node:fs/promises';
test('images become a PDF and PDF pages render to actual PNG bytes', async ({ page }) => {
  await page.goto('/pdf/from-images');
  const data = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 8;
    c.height = 4;
    const x = c.getContext('2d')!;
    x.fillStyle = 'red';
    x.fillRect(0, 0, 8, 4);
    return c.toDataURL().split(',')[1];
  });
  await page
    .getByLabel('Image files')
    .setInputFiles({ name: 'red.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') });
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
  await page.getByRole('button', { name: 'Remove supported metadata and convert' }).click();
  await expect(page.getByRole('status')).toContainText('Finished');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const bytes = await readFile(await (await pending).path());
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  await page.goto('/pdf/to-images');
  await page
    .getByLabel('PDF files')
    .setInputFiles({ name: 'red.pdf', mimeType: 'application/pdf', buffer: bytes });
  await page.getByLabel('Resolution (DPI)').fill('72');
  await page.getByRole('button', { name: 'Convert', exact: true }).click();
  await page.getByRole('button', { name: 'Remove supported metadata and convert' }).click();
  await expect(page.getByRole('status')).toContainText('Finished');
  const imagePending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const png = await readFile(await (await imagePending).path());
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(png.readUInt32BE(16)).toBe(596);
  expect(png.readUInt32BE(20)).toBe(842);
});
test('local PDF extraction produces pages in requested order without ads', async ({ page }) => {
  const source = await PDFDocument.create();
  source.addPage([200, 300]);
  source.addPage([400, 500]);
  await page.goto('/pdf/extract');
  await page.getByLabel('PDF files').setInputFiles({
    name: 'source.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await source.save()),
  });
  await page.getByLabel('Pages in output order').fill('2,1');
  await page.getByRole('button', { name: 'Process PDF' }).click();
  await expect(page.getByRole('status')).toContainText('ready');
  await expect(page.locator('.ad')).toHaveCount(0);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const output = await PDFDocument.load(await readFile(await (await pending).path()));
  expect(output.getPages().map((p) => p.getWidth())).toEqual([400, 200]);
});
