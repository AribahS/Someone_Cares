import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
await mkdir('visual-review/landing-reference-shots', { recursive: true });
const browser = await puppeteer.launch({ headless: true });
for (const size of [{ width: 390, height: 800 }, { width: 1366, height: 650 }]) {
  const page = await browser.newPage();
  await page.setViewport({ ...size, deviceScaleFactor: 1 });
  await page.goto('file:///C:/Users/Admin/Downloads/landing-simple-night.html', { waitUntil: 'load' });
  await page.screenshot({ path: `visual-review/landing-reference-shots/reference-${size.width}x${size.height}.png`, fullPage: true });
  console.log(size, await page.evaluate(() => ({ scrollHeight: document.documentElement.scrollHeight, title: document.querySelector('h1')?.textContent, penguins: [...document.querySelectorAll('.pg')].map((node) => node.getBoundingClientRect().toJSON()), actions: document.querySelector('.actions').getBoundingClientRect().toJSON() })));
  await page.close();
}
await browser.close();
