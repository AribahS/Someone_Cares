import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';
await mkdir('visual-review/night-landing-shots', { recursive: true });
const browser = await puppeteer.launch({ headless: true });
for (const size of [{ width: 390, height: 800 }, { width: 1366, height: 650 }]) {
  const page = await browser.newPage();
  await page.setViewport({ ...size, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('someone-cares-mode', 'day');
    localStorage.setItem('someone-cares-outfits-v1', JSON.stringify({ enabled: false }));
  });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: `visual-review/night-landing-shots/app-${size.width}x${size.height}.png`, fullPage: true });
  console.log(size, await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    clientHeight: document.documentElement.clientHeight,
    mode: document.querySelector('.landing-night').dataset.mode,
    stars: document.querySelectorAll('.night-star').length,
    flakes: document.querySelectorAll('.night-flake').length,
    actions: document.querySelector('.night-actions').getBoundingClientRect().toJSON(),
    hill: document.querySelector('.night-hill').getBoundingClientRect().toJSON(),
    scarves: [...document.querySelectorAll('.night-penguin .peng-scarf')].length,
  })));
  await page.close();
}
await browser.close();
