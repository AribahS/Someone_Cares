import { mkdir } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const base = 'http://127.0.0.1:5174';
const out = 'visual-review/landing-polish-shots';
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true });
for (const mode of ['day', 'night']) {
  for (const size of [{ width: 390, height: 800 }, { width: 1366, height: 650 }]) {
    const page = await browser.newPage();
    await page.setViewport({ ...size, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument((theme) => {
      localStorage.setItem('someone-cares-mode', theme);
      localStorage.setItem('someone-cares-companion', 'sunshine');
    }, mode);
    await page.goto(base, { waitUntil: 'networkidle0' });
    const name = `${mode}-${size.width}x${size.height}.png`;
    await page.screenshot({ path: `${out}/${name}`, fullPage: true });
    const metrics = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
      heading: document.querySelector('.landing-heading h1').getBoundingClientRect().toJSON(),
      buttons: document.querySelector('.landing-actions').getBoundingClientRect().toJSON(),
      penguins: document.querySelector('.landing-penguins').getBoundingClientRect().toJSON(),
      footer: document.querySelector('.landing-footer a').getBoundingClientRect().toJSON(),
      write: getComputedStyle(document.querySelector('.landing-write')).color,
    }));
    console.log(name, JSON.stringify(metrics));
    await page.close();
  }
}
await browser.close();
