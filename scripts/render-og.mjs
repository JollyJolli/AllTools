import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
const svg = await readFile('public/og.svg', 'utf8');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    `<style>body{margin:0}</style><img width="1200" height="630" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`,
  );
  await page.locator('img').evaluate((img) => img.decode());
  await page.screenshot({ path: 'public/og.png' });
} finally {
  await browser.close();
}
